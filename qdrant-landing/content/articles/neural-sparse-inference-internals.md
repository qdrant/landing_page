---
draft: false
title: "How Neural Sparse Inference Works"
short_description: "How SPLADE-like models turn text into sparse vectors, how SparseUp does it differently, and how to run both fast on a Mac GPU"
description: "We go through the steps that SPLADE-like models take to produce sparse vectors, look at how SparseUp changes them, and walk through the optimizations that made inference 1.2 to 1.6 times faster than PyTorch on an Apple GPU, using Swift and MLX."
social_preview_image: /articles_data/neural-sparse-inference-internals/preview/social_preview.jpg
preview_dir: /articles_data/neural-sparse-inference-internals/preview
keywords:
  - sparse vectors
  - neural sparse models
  - SPLADE
  - inference
  - MLX
author: Clelia Bertelli
date: 2026-12-20T00:00:00Z
category: embedding-research
---

If you ask people about [sparse vectors](https://qdrant.tech/documentation/manage-data/vectors/#sparse-vectors) and [hybrid search](https://qdrant.tech/documentation/search/hybrid-queries/), most will think of [BM25](https://en.wikipedia.org/wiki/Okapi_BM25), a bag-of-words retrieval algorithm that scores a term based on its frequency. That works well for logs, name registries, and product codes, but BM25 knows nothing about the _context_ of a text, so rarity ends up standing in for relevance.

Neural (or _learned_) sparse models were built to fill that gap. [SPLADE](https://huggingface.co/naver/splade-v3), introduced in 2021, is still the best known of them, and models like [IBM's granite-30m](https://huggingface.co/ibm-granite/granite-embedding-30m-sparse) follow its architecture. More recent ones, like [SlideOn](https://huggingface.co/lightonai/SlideOn) and [SparseUp](https://www.linkup.so/blog/introducing-sparseup-v2-by-linkup), take a different route and start mostly from dense models. 

Running these models takes only a few lines of code, which hides what they actually do. We wanted to look inside them, and then to make them fast on Apple consumer hardware, the kind of machine that many of us develop on, instead of a data center GPU. This article will guide you through our exploration, and along the way we will try to answer three questions: how does a neural sparse model really turn a text into a sparse vector, what does SparseUp do differently from SPLADE, and which changes made inference on a consumer GPU faster than PyTorch on the same machine?

This article is intended for engineers who use or serve embedding models and are curious about what happens inside them: expect matrices, shapes, and a few timings (_no language-specific knowledge required_, and the lessons at the end apply to any GPU).

## SPLADE and SPLADE-Like Model

To bring fast, GPU-based inference for sparse neural models to Apple consumer hardware, we first translated the inference pipeline of two models: SPLADE and Granite (linked above).

Before the details, the diagram below follows a tiny batch of two texts through a SPLADE-like model. Use the Step button to move forward, and read the five steps after it to see what each frame does.

{{< island path="content/articles/headless/neural-sparse-inference-internals/splade-pipeline" width="760" ratio="760 / 330" >}}
Animated diagram. A batch of two texts goes through a SPLADE-like model in five steps: tokenize and pad, embed, layers, scores for every word of the vocabulary, and pooling with relu, max, and log into a sparse vector.
{{< /island >}}

Despite using two different base models (BERT for SPLADE, RoBERTa for Granite), the steps they take to produce sparse vectors are the same:

1. First, the input texts are [tokenized](https://huggingface.co/learn/llm-course/en/chapter2/4), i.e. turned into numeric representations based on the vocabulary that the model's tokenizer uses. Since we often perform inference on multiple texts at once, and the texts might not all have the same number of tokens, we "align" them to the longest text in the batch by adding padding tokens. Since padding tokens don't really have any informational relevance, we also produce an attention mask, which tells the model what tokens are usable (giving them a `1`) and what tokens are just padding (`0`). The attention mask and the tokenized IDs both have the same shape, i.e. `[n_texts_in_batch, longest_tokenized_text]`, which we will refer to as `[B, T]`.
2. The token IDs we have, alone, don't give us any particular information: token `75` is not necessarily "closer" or "more similar" to token `76` than `9846`. The first step is then to associate these tokens to learned embeddings, that the model produced during training. This takes three tables, which we add together:
   - **Word table.** A table of learned embeddings, of shape `[vocabulary_size, hidden_dimension]` (shorthand: `[V, H]`), each corresponding to a token in the model's volcabulary. The model vocabulary matches the tokenizer's one, so that looking up `word_table[i]` gives the `H`-dim embedding for token `i`. For the sake of synthesis, we will use Granite's numbers from now on (`V = 50265`, `H = 384`).
   - **Positions table.** The word table alone doesn't tell the model where each token is in the input text: `dog bites man` and `man bites dog` might give the same result, if not ordered properly. That's why we use a positions table, of shape `[max_dim + offset, H]`, that tells the model how the tokens are layed out in the sentence. Here `max_dim` is the maximum number of allowed tokens, and `offset` is the positional offset that the model uses, for Granite respectively `512` and `2`.
   - **Types table.** Last but not least, we add a types table: BERT-based encoders are trained on couple of sentences, so the text can be either sentence 0 or sentence 1. In our case, since we are dealing with standalone texts, not coupled, we only use types from the first row of the types table.

   At this point, we add `word_table[input_ids] + positions_table[offset:offset+T] + types_table[0]` and we obtain our first-stage embeddings, the ones that will actually go through the hidden layers where the attention and feed-forward passes are performed. Before that, we apply [layer normalization](https://docs.pytorch.org/docs/2.16/generated/torch.nn.LayerNorm.html).
3. Now the tokens go through the hidden layers, which is where the model actually reads the text. Each layer has two blocks, attention and feed-forward, and the tokens pass through all the layers one after the other (6 layers in Granite, 12 in SPLADE v3).
   - **Attention.** It lets every token look at the other tokens, so that the vector for `bank` ends up different next to `river` than next to `money`. To do that, the model multiplies each token vector by three learned matrices, which gives three new vectors: a _query_, a _key_, and a _value_. The query of a token is compared with the keys of all the tokens, a [softmax](https://docs.pytorch.org/docs/2.16/generated/torch.nn.Softmax.html) turns the comparison scores into weights that sum to `1`, and the new vector of the token is the sum of all the values, weighted that way.
   - **The attention mask.** Before the softmax, we add a very large negative number to the scores of the padding tokens, so that their weight becomes `0` and no real token listens to them.
   - **Residual and normalization.** The attention result goes through one more matrix, is added back to the vector that the token had before attention (a _residual connection_, which keeps the original signal from getting lost), and is normalized with layer normalization.
   - **Feed-forward.** This block takes every token vector on its own, expands it to a larger size with one matrix, applies an activation function, shrinks it back with a second matrix, and again adds the result to its input and normalizes it.

   After the last layer the shape is still `[B, T, H]`, but each of the `T` vectors now carries information about its context.
4. The hidden layers give us one vector per token, while a sparse vector needs a weight for every word of the vocabulary, so one more step is needed. It is a small head (the same one that the model used to learn to predict masked words during training), made of a dense layer, an activation, and a layer normalization, followed by a multiplication with the word table of step 2, transposed to shape `[H, V]`, and a bias. Reusing the word table is intentional: multiplying a token vector by it measures how close that token is to each word of the vocabulary. The output has shape `[B, T, V]`, which means one score per vocabulary word, for every token of every text. This is also where SPLADE _expands_ the text: a token can get a high score for words that are not in the text at all, so a text about a `dog` can give weight to `puppy` or `animal`, and a search that only knew `dog` would miss those matches.
5. Finally, we turn the scores into one vector per text. Negative scores are set to `0` (this is the [`relu`](https://docs.pytorch.org/docs/2.16/generated/torch.nn.ReLU.html) function), so that only the words that fit the text keep a weight. Then we apply `log(1 + score)`, which squeezes large scores, so that a few words cannot dominate the vector. For every word, we then keep its highest score across the tokens of the text, ignoring the padding tokens. The result has shape `[B, V]` and it is mostly zeros, because the model was trained to use few words. We keep only the non-zero entries, as pairs of a vocabulary ID and a weight, and that is the sparse vector.

To sum up, a SPLADE-like model reads the text with a BERT-style encoder, scores every word of the vocabulary for every token, and keeps the best score of each word.

## A Different Take: SparseUp

SPLADE is not the only way to get a sparse vector from a language model. SparseUp, from [Linkup](https://linkup.so), has the same goal, a weight for every word of the vocabulary, but it changes both how the text is read and how the scores become a sparse vector.

The diagram below follows one short document through SparseUp, with the two kinds of layer and the new last step. To keep it readable, the sliding window is 1 token here (it is 64 in the model) and the top-k keeps 2 words (it keeps 12).

{{< island path="content/articles/headless/neural-sparse-inference-internals/sparseup-pipeline" width="760" ratio="760 / 350" >}}
Animated diagram. A document goes through SparseUp in five steps: tokenize with a prefix, embed, rotary positions (RoPE), sliding-window and full-attention layers, a gated feed-forward block, scores with a shift of 18 and a top 12 per token, and pooling with max, log, and a fold of case variants.
{{< /island >}}

The first change is the base model. SparseUp is built on ModernBERT, a more recent encoder than BERT and RoBERTa, and this changes the encoder in three ways:

- **Positions.** There are no positions table and no types table. Instead, the query and key vectors of each token are rotated by an angle that depends on the token's position (a technique called [_RoPE_](https://arxiv.org/abs/2104.09864)), so the attention score between two tokens depends on how far apart they are.
- **Attention.** In 14 of the 22 layers, a token only looks at the tokens within 64 positions on each side (a [_sliding window_](https://sebastianraschka.com/llm-architecture-gallery/swa/)), while every third layer lets each token look at all the others. This keeps attention cheap on long texts, which is why SparseUp accepts up to 8,192 tokens, against 512 for Granite. The two kinds of layer also use different rotation bases.
- **Layers.** Normalization comes before attention and before feed-forward, instead of after, and the feed-forward block is _gated_: it splits its output in two halves and multiplies [`gelu(first)`](https://docs.pytorch.org/docs/2.16/generated/torch.nn.GELU.html) by `second`. Apart from the final bias, the model has no bias terms.

The second change is the last step. The head is the same idea as before (normalization, a dense layer, an activation, another normalization, and the word table plus a bias), but SPLADE's `log(1 + relu(score))` is replaced by a sequence of steps that gives more control over the result:

1. **Shift.** Subtract `18` from every score and set negative results to `0`, so that only scores above `18` count.
2. **Top 12.** For every token, keep its 12 best words and drop all the others (words tied with the 12th stay, so a token can keep a few more).
3. **Max and log.** Take the max over the tokens of the text, ignoring the `[Q]` or `[D]` prefix that marks a query or a document, and apply `log(1 + score)`.
4. **Fold.** Some vocabulary entries are the same word written in different ways, like `Paris`, `paris`, and `Paris` with a leading space. A lookup table maps all of them to one dimension, keeping the highest score.

To sum up, these are the main differences:

| | SPLADE v3 and Granite | SparseUp |
| --- | --- | --- |
| Base model | BERT and RoBERTa | ModernBERT |
| Token positions | Learned positions table | Rotation of queries and keys (RoPE) |
| Attention | Every token sees all the others | Sliding window in 14 of 22 layers |
| Normalization | After attention and feed-forward | Before attention and feed-forward |
| Feed-forward | Expand, activate, shrink | Gated |
| From scores to sparse vector | `log(1 + relu(score))`, then max over tokens | Shift by 18, top 12 per token, max over tokens, log, fold |
| Maximum text length | 512 tokens | 8,192 tokens |

## Running Sparse Inference on a Mac GPU

Every step above is an array operation: a lookup, a matrix multiplication, or a normalization. Apple silicon is a good fit for this kind of work, because the CPU and the GPU share the same memory, so arrays do not need to be copied before the GPU can use them. [MLX](https://github.com/ml-explore/mlx) is Apple's array library for this hardware, and [mlx-swift](https://github.com/ml-explore/mlx-swift) lets [Swift](https://swift.org) code use it, sending the work to the GPU through [Metal](https://developer.apple.com/metal/). 

{{< accordion >}}
- title: "Why Swift?"
  content: |
    The choice of Swift wasn't casual: it's a low-level, high-performance language that is already integrated with the Apple ecosystem (given that it's Apple's own language), so it's hands down the best candidates for macOS-native inference.
{{< /accordion >}}

We used it to write [splade-swift](https://github.com/AstraBert/splade-swift), a library that runs SPLADE v3, Granite, and SparseUp following the steps of this article, with one array operation per step. After a first version worked, we measured where the time went and fixed the slowest parts first. All the numbers below come from a Mac with an M4 chip and 48 GB of shared memory, on documents from three [BEIR](https://github.com/beir-cellar/beir) corpora: SciDocs, FiQA, and TREC-COVID.

### Sort Texts by Length

The diagram below shows how much of a batch is padding when the same four texts are batched in random order, and when they are batched after sorting by length.

{{< island path="content/articles/headless/neural-sparse-inference-internals/padding-batching" width="760" ratio="760 / 318" >}}
Diagram. The same four texts padded in one random-order batch, with 1,920 tokens processed, and in two batches sorted by length, with 1,140 tokens processed. Real text is solid and padding is dashed.
{{< /island >}}

Padding is wasted work: the GPU spends time on tokens that carry no information. If a batch holds one text with 500 tokens and fifteen texts with 20 tokens, the GPU processes 16 x 500 = 8,000 tokens, when only 800 of them matter.

The fix is to sort the texts by token count before building batches, so that texts in the same batch have similar lengths. We cut the sorted list into batches of at most 16 texts and at most 4,096 padded tokens, and then put each vector back at the position of its text, so that the output order matches the input order.

This was the biggest win, and it works on every model. It also affects how fairly you can compare libraries: our PyTorch benchmark with fixed batches of 16 texts ran SparseUp at about 21 documents per second on SciDocs, and with the same sorting rule it ran at about 39, nearly twice as fast, without any change to the model.

### Take the Max Before the Log

The textbook formula applies `log(1 + relu(score))` to every score of the `[B, T, V]` array, and then takes the max over the tokens. But `relu` and `log` never change the order of values, because larger inputs always give larger (or equal) outputs, so the max can come first and the result is the same.

Taking the max first means that `relu` and `log` run on a `[B, V]` array, which is `T` times smaller. The only precaution is to give padding tokens a very negative score before the max, so that they never win.

### Use Half Precision and Fused Kernels

The weights are stored in half precision, with 2 bytes per number instead of 4, which halves the data that the GPU has to move. SPLADE v3 and Granite use `float16`, and SparseUp uses `bfloat16`, a 16-bit format with the same range as `float32` but fewer digits.

Two more details reduce the work:

- Attention and layer normalization use [MLX's _fused_ kernels](https://swiftpackageindex.com/ml-explore/mlx-swift/main/documentation/mlx/mlxfast), which run each of them as a single GPU program instead of several separate ones, so the intermediate arrays are never written to memory. 
- The head multiplies by the word table and adds the bias in one operation ([`addMM`](https://swiftpackageindex.com/ml-explore/mlx-swift/main/documentation/mlx/addmm(_:_:_:alpha:beta:stream:))). Since `float16` cannot hold very large numbers (its maximum is about 65,000), the padding mask adds `-10,000` instead of something like `-1e9`: that is already enough for the softmax to give those tokens a weight of `0`.

### Find the Slow Step Before Fixing It

SparseUp's last step is heavier than SPLADE's. With the cap of 4,096 padded tokens per batch and a vocabulary of 50,370 words, the `[B, T, V]` array of scores holds about 206 million numbers, or about 400 MB in half precision, which means every operation that reads or writes this array can cost a good amount of time.

We first guessed that the large matrix multiplication was the slow part. To check, we timed every step of the last stage, waiting for the GPU to finish each one (GPU work runs in the background, so a timer that does not wait measures nothing). The multiplication was not the problem: the _top-k_, which keeps the `k` best values of a row, took about three quarters of the time.

top-k might _look_ like a friendly and easy-to-run operation, but it hides an interesting trapdoor for GPUs: top-k is performed in MLX by sorting, and the GPU sort is fast only when a row has at most 2,048 elements, because then one group of GPU threads can sort it alone (this is what we found in the [MLX source](https://github.com/ml-explore/mlx/blob/main/mlx/backend/metal/sort.cpp)). Our rows have 50,370 elements, so MLX takes a slower multi-pass path.

The solution is to do top-k in two steps, on rows that are short enough for the fast path. The best 12 values of the whole row are always among the best 12 values of their own block, so we can cut the row into blocks, take the top 12 of each block, and then take the top 12 of what is left. Here is the idea with `k = 2` and a row of 8 values, cut into 2 blocks:

```text
row:             [3, 9, 1, 7 | 8, 2, 6, 5]
top 2 per block: [9, 7]      | [8, 6]
top 2 of those:  [9, 8]      (the same as the top 2 of the whole row)
```

The diagram below shows the idea on a row of 8 scores.

{{< island path="content/articles/headless/neural-sparse-inference-internals/two-step-topk" width="760" ratio="760 / 338" >}}
Diagram. The top 2 of a row of 8 scores found in two steps: cut the row in 2 blocks, keep the top 2 of each block, then take the top 2 of the 4 candidates.
{{< /island >}}

For SparseUp, `50,370 = 30 x 1,679`, so each row becomes 30 blocks of 1,679 elements, each within the fast path. The first step leaves `30 x 12 = 360` candidates, and the second step picks the final 12 among them. This cut the time of the last stage for a batch of 16 texts from about 206 ms to about 119 ms.

Three smaller changes added up on top of it:

- **Mask the small array.** The tokens that must not count (padding and the prefix) are marked on the small per-token array that holds the top-12 cut, not on the 400 MB score array.
- **Work in chunks.** The last stage runs on 512 tokens at a time, keeping a running max per word. The max of the chunk maxes is exactly the max of all the tokens, and the big array stays small.
- **Fuse the small operations.** MLX's [`compile`](https://swiftpackageindex.com/ml-explore/mlx-swift/main/documentation/mlx/compilation) merges the small element-wise steps into one GPU program, which gave about 4%.

### Results

To see what these changes are worth, we compared our library with PyTorch on the same Mac, running on the same GPU and in the same half precision. Each model has its own PyTorch baseline:

- **granite-30m and splade-v3** run with [sentence-transformers](https://sbert.net), in batches of 16 texts.
- **SparseUp** runs with the code published together with the model. We gave it the same sorting rule as our library (see above), so that the comparison is fair.

The table shows the documents per second on SciDocs, the first of the three corpora we measured.

| Model | Swift and MLX | PyTorch | Speedup |
| --- | --- | --- | --- |
| granite-30m | 264 documents per second | 177 | 1.5x |
| splade-v3 | 101 | 82 | 1.2x |
| SparseUp v2 | 57 | 39 | 1.5x |

On all three corpora (SciDocs, FiQA, and TREC-COVID) and for all three models, our library is between 1.2x and 1.6x faster. For SparseUp, the two-step top-k alone raised throughput by about a quarter.

## What We Take From It

Three lessons came out of this work, and none of them is specific to Swift or to Apple hardware:

1. **Time every step before optimizing.** The slow step of SparseUp was not the one we expected, and we would have lost days on the wrong one.
2. **Padding costs more than it looks.** Sorting texts by length was worth more than any change inside the model.
3. **Do the work on the small array.** Moving the mask, the max, and the log to the small arrays saved passes over the 400 MB one.

The vectors that the library produces are lists of indices and values, which is the same format that Qdrant uses for [sparse vectors](https://qdrant.tech/documentation/manage-data/vectors/#sparse-vectors), so they can go straight into a collection. If you want to try it, or to look at how each step is written, the code is on [GitHub](https://github.com/AstraBert/splade-swift).
