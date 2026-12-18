---
draft: false
title: "Astra Beat Embeddings. Which Ones?"
short_description: "Astra wrote a surprisingly good search ranker. We tested it on held-out queries, fresh citation data, and stronger baselines."
description: "Astra's retrieval code beat BM25 on two datasets. All three embedding models we tested beat Astra on both."
preview_image: /blog/ai-written-search-vs-embeddings/hero.jpg
social_preview_image: /blog/ai-written-search-vs-embeddings/preview/social_preview.jpg
title_preview_image: /blog/ai-written-search-vs-embeddings/preview/title.jpg
small_preview_image: /blog/ai-written-search-vs-embeddings/preview/preview.jpg
date: 2026-12-10
author: Dylan Couzon, Anush
author_profile: dylan-couzon
featured: false
tags:
  - embeddings
  - hybrid search
  - benchmark
  - ai-agents
---

[Jack Morris said on X](https://x.com/jxmnop/status/2129696948122943677) that GPT-6.2 Astra hand-wrote vectors that beat prior state-of-the-art embedding models.

[![Screenshot of Jack Morris's X post claiming Astra hand-wrote vectors that outperformed prior state-of-the-art embedding models.](/blog/ai-written-search-vs-embeddings/jack-morris-post.png)](https://x.com/jxmnop/status/2129696948122943677)

I read "hand-wrote vectors" and thought of [weight-space programming](https://rikiyat.github.io/blog/weight-space-programming/), where a model works directly with neural network weights. The [gist](https://gist.github.com/jxmorris12/e46b73b75415f98a3e25c435a5d6f8d8) describes something more familiar to search engineers. Astra wrote scoring code that computed the vectors. Its strongest embedding baseline on SciFact was unsupervised CDE from 2024. I wouldn't call that state of the art today. Show me what Astra does against an embedding model I'd ship.

The SciFact score held up with the test set hidden. The tweet sold it as a win over state of the art. I think that's a stretch. Every embedding model we tested beat Astra on both benchmarks we ran. The result I'd brag about is the CPU-only ranker that beat [BM25](https://pages.nist.gov/trec-browser/trec3/proceedings/#okapi-at-trec-3), a 32-year-old keyword ranking algorithm. I'd give Astra credit for a good keyword ranker and stop there.

## Every Embedding Model We Tested Beat Astra

Astra wrote a CPU-only ranker that combined BM25, a biomedical thesaurus, and a small model trained on 809 labeled SciFact claims. We scored it on held-out queries and ran the embedding models without tuning them on that split. Even text-embedding-3-large, which came out nine months before CDE, beat Astra on both datasets.

{{< chart id="coding-agent-retriever/ndcg" caption="Citation queries from papers published after the tested models were released. Higher nDCG@10 is better." caption2="Astra's SciFact score is the mean of three held-out runs." >}}

The chart shows nDCG@10, which rewards putting relevant results near the top of the first 10 hits. On the recent citation set, the embedding models led Astra by 0.05 to 0.07. Astra still improved on BM25 by 0.064, close to its 0.062 average gain on SciFact.

## The SciFact Score Held Up With the Test Set Hidden

I thought taking away the test scores would hurt. It didn't in our first held-out run. We ran it twice more, and one run scored lower. The three-run mean still beat the gist's CDE baseline. Even Astra's best held-out run trailed the weakest of the three embedding models we tested.

SciFact asks a retriever to find the paper abstract that supports or refutes a claim. The gist reports repeated test scores and 50 inspected test queries. We compared a run with test feedback against three runs where Astra could see only the corpus, labeled training claims, and training scores. For those three runs, we froze the ranker before scoring it on test queries. We barred neural models, network access, and hard-coded answers in Astra's ranker.

| SciFact result | Test feedback during development | nDCG@10 |
| --- | --- | ---: |
| CDE in the gist | Published baseline | 0.728 |
| Astra in the gist | Yes | 0.756 |
| Our Astra run with feedback | Yes | 0.758 |
| Held-out run 1 | No | 0.762 |
| Held-out run 2 | No | 0.762 |
| Held-out run 3 | No | 0.719 |
| **Mean of our held-out runs** | **No** | **0.748** |

## Astra's Gain Over BM25 Survived Fresh Data

**Without tools, Astra named the source paper for 37% of SciFact test claims.**

SciFact has been public since 2020. We checked every program Astra wrote and found no stored answers. Familiarity with the benchmark could still help it pick ranking tricks. We built a second test from biomedical papers published in November and December 2026. Each query was a sentence that cited an earlier paper. The cited paper's abstract was the target.

We also checked what the labels bought us. On SciFact, giving Astra's ranking features equal weights dropped its score from 0.762 to 0.733. A standard learning-to-rank setup with the same labels scored 0.702. The choice of ranking features and how the ranker weighted them both mattered in this test.

The agent mattered too. With the same setup, Claude Fable 5.2 came close to Astra on both datasets. GLM-5.3 barely beat BM25.

## What I'd Use

I'd start with a strong embedding model. I'd try Astra's CPU-only ranker if I already had several hundred labeled queries and wanted to skip embedding inference. I'd make the call on fresh queries from my own workload.

## Before You Share the Next "Agent Beat Embeddings" Post

1. **Which embeddings?** Astra beat unsupervised CDE from 2024 on SciFact. Even text-embedding-3-large beat Astra on both datasets we tested.
2. **Who got the labels?** Astra tuned on 809 SciFact claims. We ran the embedding models without tuning on that split. In [our earlier test of papr-embed-code-1](/blog/papr-embed-code/#full-results), we flagged SciFact because both model sizes trained on that split.
3. **When did the test set become visible?** The gist reports repeated test scores during development. Our held-out runs scored the ranker after we froze it, and the SciFact result held up.

Here's the headline I'd share. **Astra wrote a CPU-only ranker in under an hour that beat BM25, even on recent papers.** Save 'state of the art' for a benchmark that includes it.
