---
title: "What Does It Cost to Know the Right Answer at 10 Billion Vectors?"
slug: supernova-10b
short_description: "A new index returns different results. How do you tell if it found something production missed? Seth Ockerman and Nathan LeRoy built Supernova to answer that question at the scale of 10 billion vectors."
description: "Seth Ockerman and his coauthors used Supernova to compute exact results for 120,000 searches over 10 billion vectors in 41.6 minutes for $32.41 in active EC2 compute."
preview_image: /blog/supernova-10b/hero.jpg
social_preview_image: /blog/supernova-10b/hero.jpg
date: 2026-12-30
author: Dylan Couzon
author_profile: dylan-couzon
tags:
  - vector search
  - benchmarks
  - research
---

If you're testing a new search index, it's tempting to use production as the answer key. The trouble is that every time the new index finds a better match than production did, your benchmark counts it as a mistake.

With exact search, you can compute the right answers once and use them to score every index you test. This is fine in theory, but when your dataset contains over 50 TiB of data, you have a very expensive problem on your hands.

We ran into this last summer while working on [Qdrant-FineWeb-10B](/blog/qdrant-fineweb-10b-release/). The 10 billion vectors were only half the benchmark. Before we could release it in September, we needed an answer key for 120,000 queries.

[Seth Ockerman](https://www.linkedin.com/in/sethockerman/), a computer science PhD student at UW-Madison, says the team initially expected to spend over **$5,000** on compute just to generate that answer key. He and Nathan LeRoy built [Supernova](https://github.com/qdrant-labs/supernova), Qdrant's open-source benchmarking toolkit, to bring that cost down.

In [their paper](https://arxiv.org/abs/2612.37646), Seth and his coauthors report running all 120,000 searches in **41.6 minutes for $32.41** in active EC2 compute. That includes the final merge and excludes startup and embedding generation.

## What does 95% recall actually mean?

You're considering an alternative to the index you run in production. It met your latency and recall targets on a random sample of 100 million vectors, or 1% of your collection. Now you're comparing both indexes on all 10 billion.

You replay a search for "trail shoes" with the original [payload filters](/documentation/search/filtering/) for size 10 (exact match) and "waterproof" in the description (full-text match). The two indexes agree on 95 of the top 100 pairs.

**Did the new index miss five pairs, or did it find five that production missed?**

If you call that 95% recall, you're giving production a perfect score for agreeing with itself. I'd love to have my performance reviews work that way.

You could pool all 105 pairs and rescore them, but that still leaves out anything both indexes missed. They could agree on all 100 results and still miss the closest match.

Running an exact search on your original 1% sample has a similar problem. There's a 99% chance the closest match never made it into that sample in the first place. On average, you'd keep just one of the shopper's true top 100. If plenty of pairs match both filters, you'd expect the 100th pair in your sample to rank around **10,000th** in the full filtered results.

{{< chart id="supernova-10b/sampling" caption="How many of the true top 100 you'd expect to keep when sampling uniformly at random from 10 billion vectors. Even a billion vectors would give you just 10 of them on average." >}}

I'd sample the queries instead. Pick real searches from the logs, keep their filters, and run an exact search against the full catalog for each one. The 100 closest matches for each query are your *ground truth*. If an index finds 95 of them, now you can call it 95% recall.

## How Supernova searched 10 billion vectors in 41.6 minutes

When you're building a benchmark, you have one luxury you rarely get in production. You know every query you're going to run before you start.

For [Qdrant-FineWeb-10B](https://huggingface.co/datasets/Qdrant/FineWeb-10B), the team ran 100,000 dense, 10,000 sparse, and 10,000 filtered searches, requesting up to 1,000 results per query. Running those workloads separately would mean reading some of the same data several times. Supernova can run all three in one pass, loading each batch of vectors once and sharing scoring work across searches that use the same vectors and distance metric.

Supernova split the collection across 20 NVIDIA A10G GPUs on EC2. As each GPU worked through its share, it kept the best 1,000 matches per query and shared the score to beat with the others.

Say one GPU finds 1,000 matches for a query that all score at least 0.8. **Now every GPU knows that anything scoring below 0.8 is out of the running.** If Supernova can establish that even the best possible score in a block of vectors falls below that cutoff, it can skip scoring the block at full precision.

Our random sample could have left out the perfect pair of shoes. With *pruning*, Supernova skips work only when it knows the answer can't change. In a [separate test on 100 million vectors](https://arxiv.org/pdf/2612.37646#page=10), pruning cut dense search time from **1,019 seconds to 464 seconds**.

For the full 10 billion, Supernova only had to merge each GPU's top 1,000, or at most 20,000 candidates per query. Combining the results for all 120,000 searches took approximately **66 seconds**.

## Who missed the five?

Suppose exact search confirms that the five pairs only the new index found belong in the top 100, along with the 95 both returned. That gives the new index **100% recall** and production **95%**. We nearly counted every improvement as a mistake.

Now imagine I'm the engineer who built the new index. I can show you 100% recall on this search, give you the exact results to prove it, and quietly leave out every query where my index fell apart.

**You can measure recall perfectly and still cherry-pick the benchmark.**

That's why I'd pick a representative set of searches before seeing either score, [compute the exact answers with Supernova](https://github.com/qdrant-labs/supernova/blob/master/docs/brute-force/overview.md), and run both indexes against every query in the set. As long as the data, queries, filters, and scoring stay the same, you can reuse those answers the next time you test an index.

I'd hold public benchmarks to the same standard, including ours at Qdrant. We should publish the queries, filters, and selection criteria up front, then release the IDs each engine returned alongside the exact matches for every query. Seth's team used 20 GPUs to compute ground truth. With both lists in hand, you can check the recall math on your laptop.

**You should be able to spot the five pairs we missed just as easily as the five queries we left out.**
