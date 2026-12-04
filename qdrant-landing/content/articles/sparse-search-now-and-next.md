---
draft: false
title: "Sparse Search in Qdrant: What's Now and What's Next"
short_description: "A deep dive into the current state and future of sparse search in Qdrant"
description: "We go through the internals of sparse search in Qdrant, the optimizations we have in place to make inverted indexes faster, and some interesting research we are keeping an eye on to make our sparse retrieval more performant and scalable."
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

Over the past few months, we at Qdrant have researched how to make sparse search faster at scale. This article walks through how sparse search works in Qdrant today, and through some innovations in the field that we are watching.

## Sparse Vectors and Inverted Indices

This article assumes you know what sparse vectors and inverted indices are. If you need a refresher, start with the [Back to Basics](https://qdrant.tech/articles/sparse-query-cutting/#back-to-basics) section of our article on sparse query cutting. In short: an inverted index keeps, for each term, a *posting list* with the IDs of the vectors that contain it and their weights, sorted by ID. Here, we focus on how Qdrant implements them.

Qdrant represents sparse vectors not as a `HashMap`, but as two separate lists of dimension IDs and weights:

```rust
pub struct SparseVector {
    // Indices must be unique
    pub indices: Vec<u32>,
    /// Values and indices must be the same length
    pub values: Vec<f32>,
}

```

Inside a segment, the dimension IDs are also not the ones of the original vectors. They are remapped to small consecutive numbers: the first dimension the segment sees gets ID 0, the second gets 1, and so on. 

So the inverted index is just an array of posting lists. The `IndicesTracker` keeps the mapping `model_dimension_id -> segment_dimension_id`, and, at search time, it remaps the query the same way, and drops the query dimensions that the segment does not have, since they cannot contribute to the score.

Here’s how that looks in practice:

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

This is a RAM index: Qdrant has three variants of inverted index, which differ in where their data lives, and this post focuses on the mutable, in-memory one (`InvertedIndexRam`), because it is the one that accepts writes, and only briefly touches upon the immutable structures.

## The Mutable, In-Memory Index

`InvertedIndexRam` lives fully in memory, on the heap (it is one of the non-evictable data structures by default), and is never saved to disk. Qdrant rebuilds it from the vector storage each time the segment loads. This keeps search fast, and writes (upserts and deletions) need no round trip to disk to update the index. 

On top of a classic inverted index, a sparse search in Qdrant uses three tricks: plain search for filters that match few points, batch scoring for indexed search, and “look-ahead” pruning that skips low-value regions of posting lists. The first two work on every index type, while pruning is specific to the mutable index. Let’s look at each of them.

### Plain Search For “Just a Few Points”

With a filter, Qdrant first estimates how many points will survive it (the *query cardinality*). If the estimate is below `full_scan_threshold` (5,000 by default), it uses plain search: scoring only those points is cheaper than walking posting lists whose elements would be mostly rejected by the filter. 

Plain search collects the IDs of the surviving points in sorted order. For each ID, it asks every posting list whether it holds that ID, then scores the query against the weights it found:

{{< island path="content/articles/headless/sparse-search-now-and-next/plain-search" width="900" ratio="900 / 440" title="Plain search: for each point the filter keeps, ask every posting list whether it holds that ID, then score the query against the weights found." >}}
Animated diagram. A filter keeps four points, d3, d5, d9, and d11. For each one, in ID order, both posting lists are asked whether they hold it, and the score is the sum of query weight times point weight.
{{< /island >}}

### Indexed Search In Batches

Plain search is only good for “just a few points”. Without a filter, or with a filter that is not particularly selective, the inverted index does the work. The most naive approach would be to keep a `point ID -> score` map and go query term by query term through the posting lists, adding `query_weight x point_weight`  to `scores[point_id]` , then sort the scores and return the top-K candidates.

This works for a small collection, but, with millions of documents, every update to the map is a random memory access, and memory is much slower than the CPU: we need a layout that fits in the CPU cache.

So we do not score all points at once: we work on one *batch* at a time, iterating over ranges of up to 10,000 consecutive IDs. Each posting list keeps a cursor that points at its next unscored element, and the batch starts at the smallest ID under any cursor. Inside the batch, each list scores only the elements it holds. The scores go into a dense array with one slot per ID of the batch, so the scoring is just:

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

After all lists are scored, we read the array once: a slot goes to the top-K pool only if its score beats the pool’s current worst score (the *threshold*), while slots that no list touched stay at zero and are never returned.

Scoring a batch moves every cursor past the end of that batch: then we compute `next_min_id`, the smallest ID under any cursor, and start the next batch there. This works because each list is sorted by ID, so a cursor only moves forward. It is also efficient: empty stretches of the ID space are skipped, and the score array is small enough to stay in the CPU cache.

After every batch, we drop the lists whose cursor reached the end (no more elements to score). In the mutable index, we can also skip some of the remaining work: the next section shows how.

{{< island path="content/articles/headless/sparse-search-now-and-next/batch-scoring" width="900" ratio="900 / 430" title="Indexed search in batches: a window of IDs, a dense score array, the top-K pool, and the jump to `next_min_id`. A window is 5 IDs here and up to 10,000 in Qdrant." >}}
Animated diagram. Posting lists are scored one window of IDs at a time into a dense array, the array is read once to update the top-K pool, and the next window starts at the smallest ID under any cursor.
{{< /island >}}

### The `max_next_weight` Trick for Pruning

Batch scoring is cheap for each element, but it still reads every element of every list. This is wasteful for the longest lists, the ones of the “hot” terms: once the top-K pool is full, a point that appears only in such a list often cannot score high enough to enter the pool, so reading it is wasted work.

So, after each batch, we can ask: can the rest of this list still change the top-K? To answer without reading the list, each element in the mutable index carries one extra value, next to its ID and weight:

```rust
pub struct PostingElementEx {
    pub record_id: u32,
    pub weight: f32,            
    pub max_next_weight: f32,
}
```

The `max_next_weight` field holds the largest weight among the elements *after* this one in the list. It is a look-ahead: it tells us the best that the rest of the list can offer, without reading it.

[3-look-ahead-value.html](Sparse%20Search%20In%20Qdrant%20What%E2%80%99s%20Now%20and%20What%E2%80%99s%20Next/3-look-ahead-value.html)

When we are done scoring a batch, have dropped the empty lists and the top-K pool is full, we try to skip a part of one list:

1. We move the longest remaining list to the front, since it has the most to gain.
2. We compute `next_min_id` over all the *other* lists: the smallest ID under their cursors.
3. If the current ID of the longest list is smaller than that, there is a stretch of IDs that only the longest list covers.
4. We compute the best score that any element in the stretch can reach: `max(weight, max_next_weight) × query weight`. 
5. If this bound is not higher than the worst score in the top-K pool, no point in the stretch can make it to the top-K. We move the cursor ahead to `next_min_id`, and start the next batch there.

This works because the points in the skipped stretch are present only in the longest list, so their whole score comes from it. At `next_min_id`, another list holds a point too, its weight adds to the sum, and the bound no longer holds: the search stops skipping there and scores normally.

This trick has two limits:

- It only works with the mutable index: the immutable structures do not store `max_next_weight`, to save space, so the bound is not available there.
- It needs non-negative query weights: a negative weight turns the largest weight into the smallest product, so the bound would be wrong.

### Persisting Changes

Since the mutable index is never saved, you might wonder whether your changes are volatile: they are not.

Every write goes to the WAL (write-ahead log) and to the vector storage on disk, and both are persistent: the mutable index is only a structure derived from them, kept in memory so that updates stay fast. If Qdrant restarts, it replays the WAL and rebuilds the index from the vector storage: no point is lost.

Later, when a segment grows big enough, the optimizer turns it into a compressed, read-only index. This one is saved to disk, and loaded as it is at the next start.

This read-only index has no look-ahead, so it cannot skip parts of a list. This is where the approximate options come in.

## What’s Next: Approximate Search and Performance Optimizations

One of our main research threads around sparse retrieval has been to find a way to bring approximate search, which is what we’re already using for dense vectors. The first step in this direction has been [the introduction of `max_sparse_dims`](https://qdrant.tech/articles/sparse-query-cutting/) in Qdrant 1.21, which limits a query to its top-N dimensions, selected by largest absolute weight, thus limiting the number of posting lists the query visit. The introduction of this trick allows us to speed up the long tail of queries (documents-as-queries, p95/p99) by 1.4-2.6x, while still retaining 95% of recall.

We introduced `max_sparse_dims` inspired by [SEISMIC](https://dl.acm.org/doi/10.1145/3626772.3657769), an approximate sparse index introduced by the [TuskANNy group](https://tuskanny.com), whose research we’ve been studying to bring even more scalable approximate search in Qdrant (stay tuned!).

Also from the TuskANNy group comes another interesting idea on which we’re keeping an eye on, which involves exact search, and tries to make it more performant by going back to “old” performance tricks that, compounded, have a strong effect on speed while not losing quality. They call this the [`abc` Index](https://arxiv.org/pdf/2611.28555). 

### `abc` Index

The `abc` index uses three core optimizations to improve performance of standard inverted indexes:

| **Optimization** | **Meaning** |
| --- | --- |
| Term-At-A-Time (TAAT) | Read one posting list in full, then the next one and so on. Add scores into one dense array |
| Block-Max MaxScore (BMMS) | Skip work when a block cannot reach the top-K pool |
| Doc-ID reordering | Reorder similar documents so that they are close in the ID space, to make posting lists more compact |

These optimizations make sense in the context of the core trick that the `abc` index uses to organize documents and posting lists (and the main difference from Qdrant): hard blocks.

Document IDs are numbers, and they are grouped by hard blocks of 8192 elements each: this means each ID falls in block `num_id // 8192` (e.g. `20_000 // 8192 = 2` ) and can be represented, within the block, with its offset (`num_id % 8192` , which, for our example, is `20_000 % 8192 = 3616`): since `8192 = 2^13`, we can represent the offsets of each block with `u16` numbers instead of `u32` or `u64` global IDs. 

At this point, we organize the posting list according to the same blocks we divided the ID space into: 

```rust
struct PostingList {
    used_blocks: Vec<bool>,
    block_ranges: Vec<u32>,
    offsets: Vec<u16>,
    weights: Vec<u8>
}
```

So, imagine our posting list for the term “Qdrant” has documents with ID 20,000 and 3,616, which fall in block 0 and 2, both with offset 3,616, and imagine we have five total blocks (approx. 40,000 points). Our posting list will only have two used block (set to `true`), each with one element in it:

```rust
let posting_qdrant = PostingList {
    used_blocks: vec![true, false, true, false, false], // only using blocks 0 and 2
    offsets: vec![3616, 3616],
    block_ranges: vec![0, 1, 2], // block 0: [0, 1), block 2: [1, 2)
    weights: vec![82, 194]
} 
```

{{< island path="content/articles/headless/sparse-search-now-and-next/abc-layout" width="900" ratio="900 / 390" title="How the `abc` index stores one term: IDs cut into blocks, one flag per block, and a slice of offsets and weights per used block." >}}
Diagram. The posting list for one term stores a used-blocks flag per block, then offsets and weights only for the blocks in use.
{{< /island >}}

Now let’s imagine a second term, “we”, that instead has documents only in block 1, and “love”, that has documents in block 0 and 4. To decide which blocks a query containing “we love Qdrant” should visit, we do a OR between the `used_blocks` fields of all terms in the query (the `abc` index paper uses bitvectors instead of booleans, but the concept is the same):

```text
              b0       b1        b2       b3       b4
"we"         false    true     false    false    false
"love"       true     false    false    false    true
"qdrant"     true     false    true     false    false
             -----------------------------------------
OR           true     true     true     false    true
```

Now, for each block that the query touches, we go through each query term and, if the query term happens to have offsets in that block, we score them and put the score inside the dense array (similarly to how we do batch scoring in Qdrant):

```rust
for block in blocks_to_visit {
    let scores = vec![0.0; 8192] // block-sized scores
    for (term, q_weight) in query.vector {
        // ignore if the term does not use the block
        if !postings[term].used_blocks[block] { continue; }
        // fold the query weight into the term's quantization parameters, once per term
        let a = q_weight * quant_offsets[term];
        let b = q_weight * quant_scales[term];
        for (offset, weight) in postings[term].offsets.iter().zip(postings[term].weights) {
            scores[offset] += a + b * (weight as f32)
        }
    }
}
```

When all terms are done, one pass over the array pushes the scores that beat the top-K threshold to the heap, and resets each slot to zero. It works very similar to Qdrant, but here the slot is simply the offset inside the block, so we don’t have to find the start of the next block and we don’t have to subtract anything from the ID. The 8192 slots stay in the fastest CPU cache. (The `a` and `b`  in the code above come from the `u8` quantization of each term: folding the query weight in once per term leaves one multiply-add for each posting.)

When a term fills most of a block, we don’t store offsets: we just keep one weight for every ID that would fall in the block, with 0 meaning “absent” (which is rare in this case, that’s why it’s efficient): scoring becomes a sequential loop that the CPU can vectorize.

As we saw for pruning in Qdrant, exact search does not have to score everything: the pruned variant of `abc`, `abc-bmms`, stores for each term the largest weight in each sub-block of 1,024 IDs, computed at build time. Unlike `max_next_weight`, this also works on the compressed index. At query time:

1. Summing `query weight × maximum` over the terms gives an upper bound for each block. Blocks are visited from the highest upper bound down.
2. When the next upper bound is not higher than the top-K threshold, the search stops.
3. Inside a block, terms too weak to put a document inside the top-K, even together, are not read in full: only the other terms are scored, and the surviving documents get the missing weights by lookup.

{{< island path="content/articles/headless/sparse-search-now-and-next/abc-search" width="900" ratio="900 / 340" title="Side by side: `abc` reads every block in ID order, while `abc-bmms` reads blocks by upper bound and stops early." >}}
Animated diagram comparing abc, which reads every block in ID order, with abc-bmms, which visits blocks by upper bound and stops once the next bound cannot beat the top-K threshold.
{{< /island >}}

The last piece is doc-ID reordering: documents that share terms get close IDs, so postings can use fewer, denser blocks and the index shrinks. The paper makes the standard method about 20x faster, so the whole build takes seconds.

## Conclusion

Sparse search in Qdrant today uses inverted indexes with a few performance tricks on top: it works well, but, as for everything, we want to make it even faster and more scalable.

In  this sense, we are now exploring two directions: approximate search, starting with `max_sparse_dims`, and faster exact search, where ideas like the `abc` index (hard blocks, block-level bounds, and doc-ID reordering) show how much room is left. Stay tuned!
