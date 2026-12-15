---
draft: false
title: "Sparse Search in Qdrant: What's Now and What's Next"
short_description: "How sparse search works in Qdrant today, and why a paper claims that exact search can beat the approximate kind"
description: "We go through the internals of sparse search in Qdrant, the optimizations we have in place to make inverted indexes faster, and a recent paper that claims exact sparse search can be up to 84x faster than ours."
social_preview_image: /articles_data/sparse-search-now-and-next/preview/social_preview.jpg
preview_dir: /articles_data/sparse-search-now-and-next/preview
weight: 1
author: Clelia Bertelli
date: 2026-12-03T00:00:00Z
keywords:
  - sparse search
  - performance
  - inverted indexes
  - abc index
category: qdrant-internals
---

On a gloomy November Monday, a couple weeks ago, we read a very interesting [paper](https://arxiv.org/pdf/2611.28555), claiming that exact sparse search could be made 6 to 84 times faster than what it is today in Qdrant. Since we have spent the past few months researching how to speed up sparse retrieval with approximate search, we were curious to explore the tricks behind that claim, and this article walks you through them, after a tour of how Qdrant does sparse search today. Along the way, we want to answer three questions: how does Qdrant answer a sparse query today, where does the time go, and which of the paper's ideas could make it faster?

<aside role="status">
    This article is the second of a two-parts series on sparse search. Here, we'll take a detailed look at search internals, so if you need a refresher of the basics we'd recommend reading the <a href="/articles/sparse-query-cutting/">first part</a>.
</aside>

This article is intended for engineers who run or build search infrastructure and who like performance and optimizations: Rust code, deep technical explanations and numbers should be expected (_viewer discretion is advised_). 

## How Qdrant Stores Sparse Vectors

Before talking about speed, let's understand what is being searched: Qdrant keeps, for every term (also called *dimension*), a *posting list* that holds the IDs of the points containing that term together with their weights, sorted by ID. A query is then answered by walking the posting lists of its terms and summing up the products of query weights and point weights.

{{< island path="content/articles/headless/sparse-search-now-and-next/posting-lists" width="760" ratio="760 / 300" >}}
Diagram. Four documents with their terms and weights, and the posting lists built from them: for each term, the IDs of the documents that contain it with their weights, sorted by ID.
{{< /island >}}

A sparse vector itself is stored as two parallel lists, one with the dimension IDs and one with the weights:

```rust
pub struct SparseVector {
    /// Indices must be unique
    pub indices: Vec<u32>,
    /// Values and indices must be the same length
    pub values: Vec<f32>,
}
```

Points live in *segments*, the units Qdrant uses to split a collection so that searching, indexing, and optimizing can happen independently of each other (see [the optimizer docs](/documentation/ops-optimization/optimizer/) for how they are created and merged), and each segment has its own inverted index. 

Inside a segment the dimension IDs of the original model are remapped to small consecutive numbers, so that the first dimension the segment sees gets ID 0, the second gets 1, and so on, which means that the whole inverted index can be a plain array of posting lists indexed by these numbers instead of a map, and that fetching a posting list is a single array access. An `IndicesTracker` keeps the mapping from model dimension to segment dimension, and, at search time, it remaps the query in the same way and drops the query dimensions that the segment has never seen, since they cannot contribute to the score.

Here is how that looks in source code:

```rust
pub struct InvertedIndexRam {
    /// Posting lists for each dimension flattened (dimension id -> posting list)
    /// Gaps are filled with empty posting lists
    pub postings: Vec<PostingList>,
    /// Number of unique indexed vectors
    pub vector_count: usize,
    /// Total size of all searchable sparse vectors in bytes
    pub total_sparse_size: usize,
}

pub struct PostingList {
    /// List of the posting elements ordered by id
    pub elements: Vec<PostingElementEx>,
}
```

This is the mutable, in-memory index (`InvertedIndexRam`), the one that accepts writes and the one we will focus on, because it is where most of the interesting tricks live.

## Where the Time Goes

The mutable index lives fully in memory, on the heap, and is what Qdrant calls a _pinned_ data structure, meaning it can never be evicted from memory. The direct consequence of this is that sparse search stays fast, even at scale, and the index accepts upserts and deletions without doing a full round-trip to disk, but this index is of course volatile and has to be reconstructed from disk for each segment at startup or reload. Also, if your index were to outgrow your RAM (which could happen in particularly memory-constrained environments), you would either have to move it to the _cached_ or _cold_ [memory tier](/documentation/ops-configuration/memory-tiers/), or your server would keep getting OOM-killed.

Keeping everything in RAM still does not make a naive search fast _enough_, because a query has to touch a lot of postings. Luckily, Qdrant uses three tricks to touch fewer of them or to touch them more cheaply: plain search for filters that match very few points, batch scoring for everything else, and look-ahead pruning for the longest posting lists. 


### When the Filter Leaves Only a Few Points

Queries often require filtering, for example to find products that can be shipped to a given region or the documents that belong to a specific costumer, and filters that are highly selective might keep only a few hundred points out of millions. At that point, walking the posting lists of the query terms would mean reading a huge number of elements just to throw most of them away (because they don't match the filter), so Qdrant first estimates how many points will survive the filter (the *query cardinality*) and, if the estimate is below `full_scan_threshold` (5,000 vectors by default), it switches to plain search, which scores only the surviving points directly.

Plain search collects the IDs of the surviving points in sorted order, and for each ID it asks every posting list of the query whether it holds that ID, then scores the query against the weights it found, as in this example where the filter keeps four points:

{{< island path="content/articles/headless/sparse-search-now-and-next/plain-search" width="900" ratio="900 / 440" >}}
Animated diagram. A filter keeps four points, d3, d5, d9, and d11. For each one, in ID order, both posting lists are asked whether they hold it, and the score is the sum of query weight times point weight.
{{< /island >}}

### When the Filter Does Not Help

Without a filter, or with one that keeps most of the collection, the search is back to walking posting lists: the most naive way to do it is to keep a map from point ID to score, go through the query terms one by one, add `query_weight x point_weight` to the entry of each point that appears in the list, and finally sort the map to extract the top-K candidates, meaning the K points with the highest scores.

This works for a small collection, but with millions of documents every update to the map is a random memory access, and memory is much slower than the CPU, so what is needed is a layout in which the scores being updated fit in the CPU cache, which is why Qdrant does not score all points at once but works on one *batch* at a time, iterating over ranges of up to 10,000 consecutive IDs.

Each posting list keeps a cursor that points at its next unscored element, and a batch starts at the smallest ID under any cursor. Inside the batch every list scores only the elements it holds, and the scores go into a dense array with one slot per ID of the batch, so the core of the scoring is just:

```rust
for posting in self.postings_iterators.iter_mut() {
    posting.posting_list_iterator.for_each_till_id(batch_last_id, self.scores.as_mut_slice(),
        |scores, id, weight| {
            let element_score = weight * posting.query_weight;
            let local_id = (id - batch_start_id) as usize;
            scores[local_id] += element_score;
        });
}
```

After all the lists are scored, Qdrant reads the array once, and a slot enters the *top-K pool* (the running set of the K best-scoring points found so far) only if its score beats the pool's current worst score, which is called the *threshold*, while untouched slots stay at zero and are never returned. Scoring a batch moves every cursor past the end of that batch, so the next batch starts at the smallest ID across all the lists, which works because each list is sorted by ID and a cursor only ever moves forward, and which also means that empty stretches of the ID space are skipped and cost nothing.

{{< island path="content/articles/headless/sparse-search-now-and-next/batch-scoring" width="900" ratio="900 / 430" >}}
Animated diagram. Posting lists are scored one window of IDs at a time into a dense array, the array is read once to update the top-K pool, and the next window starts at the smallest ID under any cursor.
{{< /island >}}

### Don't Read What Cannot Win

Batch scoring is cheap per element, but it still reads every element of every list, and that might not be optimal for the longest lists (which correspond to very "popular" terms of the sparse vocabulary). Many of the elements in these lists only share one term with the query, so their score only comes from that posting. When the top-K pool is full, it's very unlikely that documents carried only by one list will make it, so reading all of them can be wasteful. 

To know when that is the case without reading the list, each element in the mutable index carries one extra value next to its ID and weight:

```rust
pub struct PostingElementEx {
    pub record_id: u32,
    pub weight: f32,
    pub max_next_weight: f32,
}
```

The `max_next_weight` field holds the largest weight among the elements that come *after* this one in the list, so it is a look-ahead that tells us the best the rest of the list can offer. When a batch is scored, the exhausted lists are dropped, and the pool is full, Qdrant tries to skip a stretch of the longest remaining list:

1. It moves the longest remaining list to the front, since it has the most to gain.
2. It computes `next_min_id` over all the *other* lists, meaning the smallest point ID under their cursors (remember that every list is sorted by ID in ascending order).
3. If the current ID of the longest list is smaller than that, there is a stretch of IDs that only the longest list covers.
4. It computes the best score that any element in the stretch can reach, which is `max(weight, max_next_weight) × query weight`.
5. If this bound is not higher than the worst score in the top-K pool, no point in the stretch can make it into the top-K, so it moves the cursor ahead to `next_min_id` and starts the next batch there.

{{< island path="content/articles/headless/sparse-search-now-and-next/max-next-weight" width="900" ratio="900 / 500" >}}
Animated diagram. After the first batch the top-2 pool is full with a threshold of 5.2. The longest remaining list, love, covers the IDs d9 to d12 alone, and its best possible score there, from max_next_weight, is 0.4, which is below the threshold, so its cursor skips ahead to d13.
{{< /island >}}

This is safe because the points in the skipped stretch are present only in the longest list, so their whole score comes from it, while at `next_min_id` another list holds a point too, its weight adds to the sum, and the bound no longer holds, so the search stops skipping there and scores normally. 

The trick has two limits: it needs non-negative query weights, because a negative weight turns the largest weight into the smallest product and the bound would be wrong, and it works only on the mutable index, because the read-only structures that come next do not store `max_next_weight` (the reason, however disappointing that might be, is just to save space).

### What Happens When Qdrant Restarts

Since the mutable index is never saved, you might wonder whether your changes are volatile and, of course, they are not: every write goes to the WAL (write-ahead log) and to the vector storage on disk, and both are persistent, so the mutable index is only a structure derived from them and kept in memory to keep updates fast, and after a restart Qdrant replays the WAL and rebuilds the index from the vector storage.

Having the whole index in RAM is the price of accepting writes, so once a segment grows big enough and stops changing, the optimizer replaces its mutable index with an immutable one (compressed and saved to disk), which comes in two flavors that differ in where the data lives while Qdrant is running.

The immutable in-RAM index is loaded into memory at startup, so it searches as fast as the mutable one and takes less space, while the immutable on-disk index stays on disk and is read when needed, so it is slower but lets a sparse collection grow beyond the memory of the machine (as said above, you can control this with memory tiers). Both leave out the look-ahead values to save space, so the pruning from the previous section works only on the mutable index.

{{< island path="content/articles/headless/sparse-search-now-and-next/index-variants" width="820" ratio="820 / 300" >}}
Diagram. The mutable index lives only in RAM and accepts writes. Once a segment stops changing, the optimizer replaces it with an immutable index, loaded into RAM or kept on disk, which is saved to disk and has no look-ahead pruning.
{{< /island >}}

## What's Next for Qdrant: Approximate Sparse Search

If you look at what we have just seen, every trick tries to make a query read fewer postings, and the most direct way to read fewer postings is to read fewer posting lists, which is the idea behind `max_sparse_dims`, available as of Qdrant 1.21 and described in [part one](/articles/sparse-query-cutting/) of this series: it limits a query to its top-N dimensions, selected by largest absolute weight, and thus limits the number of posting lists the query has to visit. It speeds up the long tail of queries (documents used as queries, p95 and p99) by 1.4 to 2.6 times while retaining 95% of recall, and it was inspired by [SEISMIC](https://dl.acm.org/doi/10.1145/3626772.3657769), an approximate sparse index from the [TuskANNy group](https://tuskanny.com), whose research our team keeps studying as a source of ideas for scaling approximate sparse search in Qdrant even further.

## The Exact Alternative: The `abc` Index

Approximate search is not the only way to go faster, though, and the paper that started this article comes from Rossano Venturini, one of the members of the TuskANNy research group: [*The abc index: Exact Retrieval for Learned Sparse Representations*](https://arxiv.org/pdf/2611.28555). 

The paper argues that the belief that approximate indexes are always faster than exact ones is simply wrong. The author builds an exact index, with no parameters to tune and no recall to give up, entirely out of well-known information retrieval optimization techniques 

On MS MARCO, encoded with four learned sparse models, Venturini reports the `abc` index being 6.5 to 84 times faster than the exact search of Qdrant, 13 to 55 times faster than that of Lucene, and, at a high number of results (k=1000), even faster than some approximate indexes, while being 1.5 to 3.6 times smaller. These are the authors' measurements and we have not reproduced them yet, but the gap is big enough to catch our attention and to make us ask ourselves: what makes the `abc` index so fast? As it turns out, nothing in the index per-se is really new, but the way optimizations are chained together is, and that's the core of the speedup.

| **Ingredient** | **What it does** |
| --- | --- |
| Term-At-A-Time (TAAT) | Reads one posting list in full, then the next one, adding scores into one dense array |
| Block-Max MaxScore (BMMS) | Skips work when a block cannot reach the top-K pool |
| Doc-ID reordering | Places similar documents close together in the ID space, so that posting lists become more compact |

The glue that keeps all these ingredients together, as well as the main difference from the sparse index layout in Qdrant, is what the paper calls _hard blocks_.

### Cutting the ID Space Into Hard Blocks

Document IDs are numbers, and the `abc` index groups them in fixed blocks of 8,192 IDs: an ID falls in block `id // 8192` (for example `20_000 // 8192 = 2`) and is represented inside the block by its offset (`id % 8192`, which for this example is `20_000 % 8192 = 3616`), and since `8192 = 2^13` every offset fits in a `u16` instead of a `u32` or `u64` global ID. The posting list is then organized along the same blocks:

```rust
struct PostingList {
	used_blocks: Vec<bool>,
	block_ranges: Vec<u32>,
	offsets: Vec<u16>,
	weights: Vec<u8>
}
```

To see how this looks, imagine that the term "Qdrant" appears in the documents with IDs 3,616 and 20,000, which fall in block 0 and block 2 with the same offset, 3,616, and imagine that there are five blocks in total (about 40,000 points): the posting list marks only blocks 0 and 2 as used, and it stores one offset and one weight for each of them.

```rust
let posting_qdrant = PostingList {
	used_blocks: vec![true, false, true, false, false], // only blocks 0 and 2 are used
	offsets: vec![3616, 3616],
	block_ranges: vec![0, 1, 2], // block 0: [0, 1), block 2: [1, 2)
	weights: vec![82, 194]
}
```

{{< island path="content/articles/headless/sparse-search-now-and-next/abc-layout" width="900" ratio="900 / 390" >}}
Diagram. The posting list for one term stores a used-blocks flag per block, then offsets and weights only for the blocks in use.
{{< /island >}}

### Deciding Which Blocks to Visit

The reward for this layout comes at query time: if "we" appears only in block 1 and "love" in blocks 0 and 4, then for a query like "we love Qdrant" you can find the blocks that are worth visiting with a plain OR of the `used_blocks` of its terms (the paper uses bit vectors instead of booleans, but the idea is the same), and every block outside that result is skipped without being looked at.

| Term | b0 | b1 | b2 | b3 | b4 |
| --- | --- | --- | --- | --- | --- |
| "we" | false | true | false | false | false |
| "love" | true | false | false | false | true |
| "Qdrant" | true | false | true | false | false |
| **OR** | **true** | **true** | **true** | **false** | **true** |

### Scoring a Block

For every block that survives, the index goes through the query terms, skips those that have nothing in the block, and adds the score of each of their offsets into a dense array that has one slot per offset of the block:

```rust
for block in blocks_to_visit {
	let scores = vec![0.0; 8192]; // block-sized scores
	for (term, q_weight) in query.vector {
		// ignore if the term does not use the block
		if !postings[term].used_blocks[block] { continue; }
		for (offset, weight) in postings[term].offsets.iter().zip(postings[term].weights) {
			// weights are stored as u8 and rescaled to f32 here, a detail we skip
			scores[offset] += q_weight * weight as f32
		}
	}
}
```

When all terms are done, one pass over the array pushes the scores that beat the top-K threshold into the heap and resets each slot to zero. This might sound familiar, as it is the same idea as Qdrant's batch scoring. There is, though, one difference that you can spot in the code: the slot is simply the offset inside the block, so the index never has to find where the next batch starts and never subtracts anything from the ID (in contrast to the `local_id = id - batch_start_id` line of the batch scoring code), and the 8,192 slots stay in the fastest CPU cache. 

For a term that fills most of a block, the index uses a *dense block*, which drops the offsets and stores one weight for each of the 8,192 that can fall within it (if an ID is absent, which is rare in this case, a weight of `0.0` is used). Dense blocks turn scoring into a sequential loop that the CPU can vectorize.

### Skipping Blocks That Cannot Win

Like the look-ahead trick in Qdrant, `abc` knows that exact search does not have to score everything, and its pruned variant, `abc-bmms`, stores for each term the largest weight in each sub-block of 1,024 IDs, computed at build time. This comes with a nice add-on: unlike `max_next_weight`, it works on the compressed index as well. At query time, scoring proceeds like this:

1. Summing `query weight × maximum` over the terms gives an upper bound for each block, and blocks are visited from the highest upper bound down.
2. When the next upper bound is not higher than the top-K threshold, the search stops, because no remaining block can change the result.
3. Inside a block, terms that are too weak to put any document into the top-K, even together, are not read in full: only the other terms are scored, and the surviving documents get the missing weights by lookup.

{{< island path="content/articles/headless/sparse-search-now-and-next/abc-search" width="900" ratio="900 / 340" >}}
Animated diagram comparing abc, which reads every block in ID order, with abc-bmms, which visits blocks by upper bound and stops once the next bound cannot beat the top-K threshold.
{{< /island >}}

### Making Blocks Denser With Doc-ID Reordering

Everything we have seen so far gets cheaper when posting lists touch fewer blocks, and the number of blocks a term touches depends on how documents are numbered, which is a choice left to whoever builds the index: if documents that contain the same terms are given neighboring IDs, a posting list gathers in a few blocks instead of being scattered over all of them.

{{< island path="content/articles/headless/sparse-search-now-and-next/doc-reordering" width="820" ratio="820 / 400" >}}
Animated diagram. Sixteen documents in four blocks start in arrival order, with the documents of two terms mixed. Each term prefers the half of the node where it is more common, every document is ranked by that preference, and sorting the node and cutting it in the middle puts each term's documents in two neighboring blocks.
{{< /island >}}

Fewer blocks mean a smaller index, more dense blocks, and fewer maxima to store for `abc-bmms`, with tighter bounds. On the CoCondenser model the paper reports doc IDs about a third smaller and the postings of a term gathered in 32% fewer blocks.

The catch is that finding a good order is expensive: the standard method, recursive graph bisection, repeatedly splits the collection in two halves and swaps pairs of documents between them, which is why many indexes skip it. The paper makes it fast with two changes:

- **Judge the order by the real index size.** Instead of an idealized cost, it measures the size of the compressed index, which lets the recursion stop earlier.
- **Rank documents instead of swapping them.** Every document of a node is scored by the half its terms prefer and the node is cut in the middle, which costs about two passes over the postings per level instead of up to 20 (see diagram above).

The results on CoCondenser, with 20 threads, are:

- **Speed:** 5.2 seconds, against 101.2 seconds for the bisection they compare to (about 19.5 times faster) and 154 seconds for Lucene's.
- **Quality:** 97.5% of the size reduction is kept.
- **Build time:** about 12 seconds for the whole `abc` build, reordering included, on 8.8 million passages.

## What We Take From It

The part that we find most interesting is that `abc` does not rely on a single clever trick, but on the way a few old ones compound once they share a layout. Beyond being a very interesting piece of research, this is also a useful lesson for anyone who maintains an inverted index, because the ideas it proposes can be applied incrementally to your solution: if your posting lists are already blocked, a dense score array per block and block-level upper bounds are cheap to add, and if they are not, a block layout with `u16` offsets is the change that makes everything else possible, while ID reordering is worth testing on its own, since it helps whatever you do afterwards.

For Qdrant this gives us two directions to work on at the same time: approximate search, starting with `max_sparse_dims` and with the ideas of SEISMIC, for the workloads that can trade a little recall for a lot of speed, and a faster exact search, for the ones that cannot, where `abc` is now the baseline that we want to measure ourselves against. Part of the fun of working on this is that nobody knows yet where the two meet, and we will keep sharing what we find along the way.
