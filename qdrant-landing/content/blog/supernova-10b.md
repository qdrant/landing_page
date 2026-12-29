---
title: "What Does It Cost to Know the Right Answer at 10 Billion Vectors?"
slug: supernova-10b
short_description: "Two indexes agree on 95 of the top 100 results. Which one missed the other five? Seth Ockerman and his coauthors built Supernova to answer that question at 10 billion vectors."
description: "Seth Ockerman and his coauthors used Supernova to compute exact ground truth for 120,000 searches over 10 billion vectors in 41.6 minutes for $32.41 in EC2 compute."
preview_image: /blog/supernova-10b/hero.jpg
social_preview_image: /blog/supernova-10b/hero.jpg
date: 2026-12-28
author: Dylan Couzon
author_profile: dylan-couzon
tags:
  - vector search
  - benchmarks
  - research
---

Your contract with your vector search provider is up for renewal. A cheaper setup hit every latency and recall target on 100 million vectors. Now you're testing it at full scale.

You replay a search for "trail shoes" with the original [payload filters](/documentation/search/filtering/) for size 10 (exact match) and "waterproof" in the description (full-text match). The two indexes agree on 95 of the top 100 pairs.

**Did the cheaper index miss five products, or did it find five that production missed?**

So far, you've measured 95% agreement. Call that recall and you've just given production a perfect score for agreeing with itself. I'd love to have my performance reviews work that way.

## What if both indexes missed the closest match?

I'd be tempted to pool the results and rescore all 105 pairs. But how do you score a pair that never made it onto either list?

**The two indexes could agree on all 100 results and still miss the same pair.**

So where would you look for that pair? You already have 100 million vectors from the first round of testing. You could run an exact search on those with the same two filters.

There's a catch. Say you picked those 100 million vectors at random from a catalog of 10 billion. That's a 1% sample. There's a 99% chance the very pair you're looking for never made it into the sample either.

On average, you'd keep just one of the shopper's true top 100. If plenty of pairs match both filters, you'd expect the 100th pair in your sample to rank around **10,000th** in the full filtered results.

{{< chart id="supernova-10b/sampling" caption="How many of the true top 100 you'd expect to keep when sampling uniformly at random from 10 billion vectors. Even a billion vectors would give you just 10 of them on average." >}}

## What would it cost to check the whole catalog?

I'd sample the queries instead. Pick real searches from the logs, keep the filters, and run an exact search against the full catalog for each one. Now you have your *ground truth*. If an index finds 95 of those 100 closest matches, that's 95% recall.

In September, we [released Qdrant-FineWeb-10B](/blog/qdrant-fineweb-10b-release/) alongside [Supernova](https://github.com/qdrant-labs/supernova), the open-source toolkit we used to compute its ground truth.

One thing we didn't share was the bill.

**$32.41.**

Before anyone forwards this to finance, that's the estimated EC2 cost for 120,000 exact searches across 10 billion vectors and the final merge. It covers active compute time only, excluding startup and embedding generation.

## How Supernova searched 10 billion vectors in 41.6 minutes

[Seth Ockerman](https://www.linkedin.com/in/sethockerman/) and his coauthors explain how they did it in a [new paper](https://arxiv.org/abs/2612.37646).

The team ran 100,000 dense, 10,000 sparse, and 10,000 filtered searches over [Qdrant-FineWeb-10B](https://huggingface.co/datasets/Qdrant/FineWeb-10B). For each query, they asked for up to 1,000 results across 10 billion documents.

Remember the problem with sampling? You throw away a pair of shoes before you know how good a match it is. Seth's team found a way to skip work once they knew it couldn't change the answer.

Supernova split the collection across 20 EC2 instances. Each had one NVIDIA A10G GPU and kept a running top 1,000 for every query.

For dense searches, Supernova used lower-precision math to put an upper bound on the score of any vector in a block, allowing for rounding error. If even that score fell short of 1,000th place, the GPU could skip scoring the entire block at full precision.

In a [separate test on 100 million vectors](https://arxiv.org/pdf/2612.37646#page=10), this technique, called pruning, cut dense search time from **1,019 seconds to 464 seconds**.

Back on the 10 billion-vector run, why was it safe to merge just the top 1,000 from each GPU?

**If a document ranks 1,001st in its own partition, there are already 1,000 documents ahead of it.** It can't make the global top 1,000, no matter what's in the other 19 partitions.

That left Supernova with at most 20,000 candidates per query. Merging the results for all 120,000 searches took about **66 seconds**.

## Who missed the five?

Say the five pairs only the cheaper index found belong in the top 100, along with the 95 both indexes returned. The cheaper index scored **100% recall**. Production scored **95%**. We nearly counted every improvement as a mistake.

Someone could invent a better index next year. Seth's team has already computed the answers we'll use to test it on FineWeb.

You can do the same with your own data. [Use Supernova to compute ground truth](https://github.com/qdrant-labs/supernova/blob/master/docs/brute-force/overview.md) once for a snapshot of your catalog. Keep the queries, filters, and scoring fixed, and you can reuse those answers across every index you test.

I'd like to see every public benchmark, including ours at Qdrant, ship with the queries, their filters, and two lists of IDs per query. What did the engine return? What did exact search return?

Seth's team used 20 GPUs to compute those answers. You can check the recall math on your laptop.

**If we claim 95% recall on that search, you should be able to tell us which five we missed.**
