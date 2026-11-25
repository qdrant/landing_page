---
title: Quantization
short_description: "Compress vectors with scalar, product, or binary quantization to shrink memory use and speed up Qdrant search."
description: "Apply quantization in Qdrant to compress high-dimensional vectors, reduce memory footprint, and accelerate similarity search while preserving recall quality."
weight: 35
cta: "Benchmark quantization on your data without any setup."
aliases:
  - ../quantization
  - /articles/dedicated-service/documentation/guides/quantization/
  - /guides/quantization/
  - /documentation/guides/quantization/
---

# Quantization {products="!serverless"}

Quantization is an optional feature in Qdrant that enables efficient storage and search of high-dimensional vectors.
By transforming original vectors into new representations, quantization compresses data while preserving close to original relative distances between vectors.
Different quantization methods have different mechanics and tradeoffs. We will cover them in this section.

Quantization is primarily used to reduce the memory footprint and accelerate the search process in high-dimensional vector spaces.
In the context of Qdrant, quantization allows you to optimize the search engine for specific use cases, striking a balance between accuracy, storage efficiency, and search speed.

There are tradeoffs associated with quantization.
On the one hand, quantization allows for significant reductions in storage requirements and faster search times.
This can be particularly beneficial in large-scale applications where minimizing the use of resources is a top priority.
On the other hand, quantization introduces an approximation error, which can lead to a slight decrease in search quality.
The level of this tradeoff depends on the quantization method and its parameters, as well as the characteristics of the data.

Qdrant supports four quantization methods:

- **[TurboQuant](#turboquant-quantization)** supports 4x to 32x compression, with strong recall across most embedding models.
- **[Scalar Quantization](#scalar-quantization)** compresses each vector component from a 32-bit float to an 8-bit integer, achieving 4x compression with minimal accuracy loss.
- **[Binary Quantization](#binary-quantization)** reduces each vector component to one to two bits for up to 32x compression. Best suited for high-dimensional, centered vector distributions.
- **[Product Quantization](#product-quantization)** enables up to 64x compression when minimizing memory is the top priority.

To help you choose the right quantization method for your use case, refer to the [next section](#how-to-choose-the-right-quantization-method).

## How to Choose the Right Quantization Method

Depending on your requirements for recall, compression, and distance metrics, consult this table for guidance:

| Compression | Method      |
|-------------|-------------|
| 4           | Use 8-bit **TurboQuant**. In our benchmarks, the 8-bit TurboQuant encoding matched or exceeded the recall of scalar quantization at the same compression, with similar speed. <br/><br/>When using the Manhattan (L1) distance metric, use **Scalar Quantization** instead. |
| 8           | Use 4-bit **TurboQuant**. It offers a good balance between recall and compression. <br/><br/>When using the Manhattan (L1) distance metric, consider using another quantization method. |
| 16          | **2-bit TurboQuant** and **2-bit binary quantization** offer similar results at this compression level. Binary quantization is faster, but TurboQuant provides better recall. |
| ~21         | **1.5-bit TurboQuant** and **1.5-bit binary quantization** offer similar results at this compression level. Binary quantization is faster, but TurboQuant provides better recall. |
| 32          | **1-bit TurboQuant** and **1-bit binary quantization** offer similar results at this compression level. Binary quantization is faster, but TurboQuant provides better recall. |
| Up to 64  | Use **Product Quantization** if the memory footprint is the top priority and accuracy and speed are not critical. |

## TurboQuant Quantization {version="1.18.0"}

TurboQuant is [a quantization method developed by Google](https://research.google/blog/turboquant-redefining-ai-efficiency-with-extreme-compression/). It operates by applying a fast random rotation to vectors before compression, which evenly redistributes data across coordinates. This allows applying a single pre-computed, globally optimized quantization mapping across the dataset, enabling TurboQuant to work effectively with any vector distribution and overcoming a key limitation found in binary quantization.

[Qdrant's implementation of TurboQuant](/articles/turboquant-quantization/) extends the original algorithm to close the gap between the algorithm's theoretical assumptions and real-world embeddings.

TurboQuant uses asymmetric quantization automatically: only stored vectors are compressed, while queries are scored in full precision. This improves accuracy and requires no additional configuration.

### Encoding Options

TurboQuant supports five bit depths:

| Encoding | Bit Depth | Compression |
|----------|-----------|-------------|
| `bits8`           | 8 bits   | 4× |
| `bits4` (default) | 4 bits   | 8× |
| `bits2`           | 2 bits   | 16× |
| `bits1_5`         | 1.5 bits | ~21× |
| `bits1`           | 1 bit    | 32× |

In our benchmarks, 4-bit TurboQuant, at twice the compression ratio of scalar quantization, delivers similar recall and speed. Results vary by dataset and embedding model: it may outperform or slightly underperform scalar quantization. This makes 4-bit TurboQuant a good default choice for many use cases.

Compared to binary quantization, TurboQuant offers better recall at lower speed and equivalent storage budgets.

The default encoding is `bits4`. `bits8`, available as of v1.20.0, offers the highest accuracy at half the compression of `bits4`.

### Distance Metric Support

TurboQuant fully supports Cosine, Dot, and Euclidean (L2) distance with SIMD-accelerated scoring.

Manhattan (L1) distance is supported but requires full vector reconstruction per comparison, making it significantly slower than the other metrics. Use Cosine, Dot, or Euclidean distance for best performance with TurboQuant.

### Rescoring {#turboquant-rescoring}

Rescoring re-evaluates the top search results with the original vectors, which recovers accuracy lost to compression. It improves search quality, but it reads the original vectors, which can slow down search when they're served from disk.

Lower bit depths lose more precision, so Qdrant rescores them by default:

| Encoding | Rescoring by default |
|----------|----------------------|
| `bits8`   | No |
| `bits4`   | No |
| `bits2`   | Yes |
| `bits1_5` | Yes |
| `bits1`   | Yes |

To override the default for a query, set the `rescore` search parameter. See [Searching with Quantization](#searching-with-quantization).

## Scalar Quantization {version="1.1.0"}

[Scalar quantization](/articles/scalar-quantization/), in the context of vector search engines, is a compression technique that compresses vectors by reducing the number of bits used to represent each vector component.

For instance, Qdrant uses 32-bit floating numbers to represent the original vector components. Scalar quantization allows you to reduce the number of bits used to 8.
In other words, Qdrant performs `float32 -> uint8` conversion for each vector component.
Effectively, this means that the amount of memory required to store a vector is reduced by a factor of 4.

In addition to reducing the memory footprint, scalar quantization also speeds up the search process.
Qdrant uses a special SIMD CPU instruction to perform fast vector comparison.
This instruction works with 8-bit integers, so the conversion to `uint8` allows Qdrant to perform the comparison faster.

The main drawback of scalar quantization is the loss of accuracy. The `float32 -> uint8` conversion introduces an error that can lead to a slight decrease in search quality.
However, this error is usually negligible, and tends to be less significant for high-dimensional vectors.
In our experiments, we found that the error introduced by scalar quantization is usually less than 1%.

However, this value depends on the data and the quantization parameters.
Please refer to the [Quantization Tips](#quantization-tips) section for more information on how to optimize the quantization parameters for your use case.

## Binary Quantization {version="1.5.0"}

Binary quantization is an extreme case of scalar quantization.
This feature lets you represent each vector component as a single bit, effectively reducing the memory footprint by a factor of 32. This is the fastest quantization method, since it lets you perform a vector comparison with a few CPU instructions. Binary quantization can achieve up to a 40x speedup compared to the original vectors.

However, binary quantization is only efficient for high-dimensional vectors and requires a centered distribution of vector components.

At the moment, binary quantization shows good accuracy results with the following models:

- OpenAI `text-embedding-ada-002` - 1536d tested with [dbpedia dataset](https://huggingface.co/datasets/KShivendu/dbpedia-entities-openai-1M) achieving 0.98 recall@100 with 4x oversampling
- OpenAI `text-embedding-3-large` - 3072d tested with [DBpedia 1M](https://huggingface.co/datasets/Qdrant/dbpedia-entities-openai3-text-embedding-3-large-3072-1M) achieving 0.9966 recall with 3x oversampling and rescoring
- OpenAI `text-embedding-3-large` - 1536d tested with [DBpedia 1M](https://huggingface.co/datasets/Qdrant/dbpedia-entities-openai3-text-embedding-3-large-1536-1M) achieving 0.9826 recall with 3x oversampling and rescoring
- OpenAI `text-embedding-3-small` - 1536d tested with [DBpedia 100K](https://huggingface.co/datasets/Qdrant/dbpedia-entities-openai3-text-embedding-3-small-1536-100K) achieving 0.9847 recall with 3x oversampling and rescoring
- Cohere AI `embed-english-v2.0` - 4096d tested on Wikipedia embeddings - 0.98 recall@50 with 2x oversampling

Models with a lower dimensionality or a different distribution of vector components may require additional experiments to find the optimal quantization parameters.

We recommend using binary quantization with rescoring enabled, because the binary pass alone loses accuracy that rescoring recovers. Keep in mind that if the original vectors are stored on disk, rescoring can significantly decrease search speed.

Additionally, oversampling can be used to tune the tradeoff between search speed and search quality at query time.

### Rescoring and Oversampling Results

A 2024 sweep over the OpenAI `text-embedding-3` models shows what rescoring and oversampling do to binary quantization in practice. The numbers below come from that run, with the setup that produced them, so you can judge how far they carry to your data.

**Setup.** 100,000 vectors sampled at random from the [DBpedia OpenAI 1M](https://huggingface.co/datasets/KShivendu/dbpedia-entities-openai-1M) dataset, embedded with `text-embedding-3-large` at 1024, 1536, and 3072 dimensions and `text-embedding-3-small` at 512, 1024, and 1536 dimensions. 100 randomly selected records served as queries. For each configuration the sweep toggled rescoring, varied the oversampling factor, and ran search limits of 10, 20, 50, and 100. Accuracy is the overlap between the quantized results and exact search, averaged over the queries. Limits 1 and 5 were excluded from the averages.

**Results.** Rescoring improved accuracy in every configuration of this sweep, and the gap was largest at low dimensionality.

| Model | Dimensions | Accuracy without rescoring | Accuracy with rescoring |
|-------|------------|----------------------------|-------------------------|
| `text-embedding-3-large` | 3072 | 76% to 77% | 97% to 99% |
| `text-embedding-3-small` | 512 | 53% to 55% | 71% to 91% |

Each range spans the search limits and oversampling factors tested. With rescoring on, raising the oversampling factor kept improving accuracy for the 3072-dimensional model. For the 512-dimensional model the gains from more oversampling were small, with or without rescoring. The improvement from rescoring itself was stable across search limits.

**Limits of this run.** Treat the ranges as indicative, not as confidence intervals: 100 queries is a small sample. The run used 1-bit binary quantization only; the [1.5-bit and 2-bit encodings](#15-bit-and-2-bit-quantization) and [asymmetric quantization](#asymmetric-quantization) added in v1.15 were not part of it and are designed to reduce exactly the low-dimensional loss the 512-dimensional row shows. Rescoring is not a guarantee of accuracy: it can only reorder candidates the binary pass already retrieved, so it recovers less when the oversampling factor is low or the dimensionality is small, and it reads the original vectors, which costs disk I/O when they are stored on disk.

**What to take from it.** Use the highest dimensionality the model offers, an oversampling factor of 3 as a starting point, and rescoring on. Keep the original vectors on disk and the quantized vectors in RAM; see [Memory and Speed Tuning](#memory-and-speed-tuning) for the memory tiers. Re-run the comparison in [Accuracy Tuning](#accuracy-tuning) on your own collection before fixing the parameters.

### Binary Quantization as Hamming Distance

The additional benefit of this method is that you can efficiently emulate Hamming distance with dot product.

Specifically, if original vectors contain `{-1, 1}` as possible values, then the dot product of two vectors is equal to the Hamming distance by simply replacing `-1` with `0` and `1` with `1`.

<!-- hidden section -->

<details>
  <summary><b>Sample truth table</b></summary>

| Vector 1 | Vector 2 | Dot product |
|----------|----------|-------------|
| 1        | 1        | 1           |
| 1        | -1       | -1          |
| -1       | 1        | -1          |
| -1       | -1       | 1           |

| Vector 1 | Vector 2 | Hamming distance |
|----------|----------|------------------|
| 1        | 1        | 0                |
| 1        | 0        | 1                |
| 0        | 1        | 1                |
| 0        | 0        | 0                |

</details>

As you can see, both functions are equal up to a constant factor, which makes similarity search equivalent.
Binary quantization makes it efficient to compare vectors using this representation.

### 1.5-Bit and 2-Bit Quantization {version="1.15.0"}

**Binary quantization** storage can use **2 and 1.5 bits** per dimension, improving precision for smaller vectors. One-bit compression resulted in significant data loss and precision drops for vectors smaller than a thousand dimensions, often requiring expensive rescoring. 2-bit quantization offers 16X compression compared to 32X with one bit, improving performance for smaller vector dimensions. The 1.5-bit quantization compression offers about 21X compression and intermediate accuracy.

A major limitation of binary quantization is poor handling of values close to zero.
2-bit quantization addresses this by explicitly representing zeros using an efficient scoring mechanism. In the case of 1.5-bit quantization, the zero-bit is shared between two values, balancing the efficiency of binary quantization with the accuracy improvements of 2-bit quantization, especially when 2-bit BQ requires too much memory.

In order to build 2-bit representation, Qdrant computes values distribution and then assigns bit values to 3 possible buckets:

- `-1` - 00
- `0` - 01
- `1` - 11

1.5-bit quantization is similar, but it merges buckets of element pairs into binary triplets.

{{< island
    path="content/documentation/headless/quantization/bit-depth"
    width="80%" ratio="2 / 1"
    title="Binary quantization at 1, 1.5 and 2 bits per dimension."
>}}
![2-bit quantization](/docs/2-bit-quantization.png)
{{< /island >}}

See how to set up 1.5-bit and 2-bit quantization in the [following section](#set-up-bit-depth).

### Asymmetric Quantization {version="1.15.0"}

The **Asymmetric Quantization** technique allows Qdrant to use different vector encoding algorithms for stored vectors and queries.
A particularly interesting combination is binary stored vectors and Scalar quantized queries.
With a binary query, every dimension contributes the same ±1 vote to the score, even where the query component is close to zero and its sign is mostly noise.
A scalar-quantized query keeps the magnitude of each component, so each dimension's contribution stays close to the exact float32 value.

{{< island
    path="content/documentation/headless/quantization/asymmetric"
    width="80%" ratio="9 / 5"
    title="Asymmetric quantization: a binary stored vector scored against a binary and a scalar-quantized query."
>}}
![Asymmetric quantization](/docs/asymmetric-quantization.png)
{{< /island >}}

This approach maintains storage size and RAM usage similar to binary quantization while offering improved precision. It is beneficial for memory-constrained deployments, or where the bottleneck is disk I/O rather than CPU.
This is particularly useful for indexing millions of vectors as it improves precision without sacrificing much because the limitation in such scenarios is disk speed, not CPU. This approach requires less rescoring for the same quality output.

See how to set up Asymmetric Quantization in the [following section](#set-up-asymmetric-quantization)

## Product Quantization {version="1.2.0"}

[Product quantization](/articles/product-quantization/) is a method of compressing vectors to minimize their memory usage by dividing them into
chunks and quantizing each segment individually.
Each chunk is approximated by a centroid index that represents the original vector component.
The positions of the centroids are determined through the utilization of a clustering algorithm such as k-means.
For now, Qdrant uses only 256 centroids, so each centroid index can be represented by a single byte.

Product quantization can compress by a more prominent factor than a scalar one.
But there are some tradeoffs. Product quantization distance calculations are not SIMD-friendly, so it is slower than scalar quantization.
Also, product quantization has a loss of accuracy, so it is recommended to use it only for high-dimensional vectors.

Please refer to the [Quantization Tips](#quantization-tips) section for more information on how to optimize the quantization parameters for your use case.

## Setting Up Quantization in Qdrant

You can configure quantization for a collection by specifying the quantization parameters in the `quantization_config` section of the collection configuration.

Quantization will be automatically applied to all vectors during the indexation process.
Quantized vectors are stored alongside the original vectors in the collection, so you will still have access to the original vectors if you need them.

*Available as of v1.1.1*

The `quantization_config` can also be set on a per vector basis by specifying it in a named vector.

### Setting Up TurboQuant

To enable TurboQuant, specify it in the `quantization_config` section of the collection configuration.

When enabling TurboQuant on an existing collection, use a PATCH request or the corresponding `update_collection` method and omit the vector configuration, as it's already defined.

{{< code-snippet path="/documentation/headless/snippets/create-collection/with-turbo-quant/" >}}

`bits` - the encoding bit depth. Defaults to `bits4`. Available values: `bits8`, `bits4`, `bits2`, `bits1_5`, and `bits1`. Lower bit depths offer higher compression at the cost of accuracy.

`memory` - the [memory tier](/documentation/ops-configuration/memory-tiers/) for the quantized vectors. By default, depends on the placement of the original vectors. See [Default Tiers](/documentation/ops-configuration/memory-tiers/#default-tiers). Set to `pinned` to always keep quantized vectors in RAM. If you're using a version older than 1.19, see [Legacy Settings](/documentation/ops-configuration/memory-tiers/#legacy-settings).

#### Select a Bit Depth

To use a specific compression level, set the `bits` parameter:

{{< code-snippet path="/documentation/headless/snippets/create-collection/with-turbo-quant-bits/" >}}

### Setting Up Scalar Quantization

To enable scalar quantization, you need to specify the quantization parameters in the `quantization_config` section of the collection configuration.

When enabling scalar quantization on an existing collection, use a PATCH request or the corresponding `update_collection` method and omit the vector configuration, as it's already defined.

{{< code-snippet path="/documentation/headless/snippets/create-collection/with-scalar-quantization-params/" >}}

There are 3 parameters that you can specify in the `quantization_config` section:

`type` - the type of the quantized vector components. Currently, Qdrant supports only `int8`.

`quantile` - the quantile of the quantized vector components.
The quantile is used to calculate the quantization bounds.
For instance, if you specify `0.99` as the quantile, 1% of extreme values will be excluded from the quantization bounds.

Using quantiles lower than `1.0` might be useful if there are outliers in your vector components.
This parameter only affects the resulting precision and not the memory footprint.
It might be worth tuning this parameter if you experience a significant decrease in search quality.

`memory` - the [memory tier](/documentation/ops-configuration/memory-tiers/) for the quantized vectors. By default, depends on the placement of the original vectors. See [Default Tiers](/documentation/ops-configuration/memory-tiers/#default-tiers).
However, in some setups you might want to keep quantized vectors in RAM to speed up the search process. If you're using a version older than 1.19, see [Legacy Settings](/documentation/ops-configuration/memory-tiers/#legacy-settings).

In this case, you can set `memory` to `pinned` to always keep quantized vectors in RAM.

### Setting Up Binary Quantization

To enable binary quantization, you need to specify the quantization parameters in the `quantization_config` section of the collection configuration.

When enabling binary quantization on an existing collection, use a PATCH request or the corresponding `update_collection` method and omit the vector configuration, as it's already defined.

{{< code-snippet path="/documentation/headless/snippets/create-collection/with-binary-quantization/" >}}

`memory` - the [memory tier](/documentation/ops-configuration/memory-tiers/) for the quantized vectors. By default, depends on the placement of the original vectors. See [Default Tiers](/documentation/ops-configuration/memory-tiers/#default-tiers).
However, in some setups you might want to keep quantized vectors in RAM to speed up the search process. If you're using a version older than 1.19, see [Legacy Settings](/documentation/ops-configuration/memory-tiers/#legacy-settings).

In this case, you can set `memory` to `pinned` to always keep quantized vectors in RAM.

#### Set Up Bit Depth

To enable 2bit or 1.5bit quantization, you need to specify `encoding` parameter in the `quantization_config` section of the collection configuration. Available values are `two_bits` and `one_and_half_bits`.

{{< code-snippet path="/documentation/headless/snippets/create-collection/with-binary-quantization-and-encoding/" >}}


#### Set Up Asymmetric Quantization

To enable asymmetric quantization, you need to specify `query_encoding` parameter in the `quantization_config` section of the collection configuration. Available values are:
- `default` and `binary` - use regular binary quantization for the query.
- `scalar8bits` - use 8bit quantization for the query.
- `scalar4bits` - use 4bit quantization for the query.

{{< code-snippet path="/documentation/headless/snippets/create-collection/with-binary-quantization-and-query-encoding/" >}}

### Setting Up Product Quantization

To enable product quantization, you need to specify the quantization parameters in the `quantization_config` section of the collection configuration.

When enabling product quantization on an existing collection, use a PATCH request or the corresponding `update_collection` method and omit the vector configuration, as it's already defined.

{{< code-snippet path="/documentation/headless/snippets/create-collection/with-product-quantization/" >}}

There are two parameters that you can specify in the `quantization_config` section:

`compression` - compression ratio.
Compression ratio represents the size of the quantized vector in bytes divided by the size of the original vector in bytes.
In this case, the quantized vector will be 16 times smaller than the original vector.

`memory` - the [memory tier](/documentation/ops-configuration/memory-tiers/) for the quantized vectors. By default, depends on the placement of the original vectors. See [Default Tiers](/documentation/ops-configuration/memory-tiers/#default-tiers).
However, in some setups you might want to keep quantized vectors in RAM to speed up the search process. Then set `memory` to `pinned`. If you're using a version older than 1.19, see [Legacy Settings](/documentation/ops-configuration/memory-tiers/#legacy-settings).


### Disabling Quantization

To disable quantization in an existing collection, you can do the following:

{{< code-snippet path="/documentation/headless/snippets/update-collection/disable-quantization/" >}}

## Searching with Quantization

Once you have configured quantization for a collection or a named vector, you don't need to do anything extra to search with quantization.
Qdrant automatically uses quantized vectors if they are available.

There are a few options that you can use to control the search process:

- `ignore` - Set to `true` to search with the original, unquantized vectors. By default, Qdrant uses quantized vectors if they are available.
- `rescore` - Whether to rescore the top-k results using the original vectors. See [Rescoring](#rescoring).
- `oversampling` - How many candidates to rescore. See [Oversampling](#oversampling).

{{< code-snippet path="/documentation/headless/snippets/query-points/with-quantization-oversampling/" >}}

### Rescoring

Qdrant can rescore the top-k search results with the original vectors to improve search quality. Rescoring can decrease search speed, especially if the original vectors are stored on disk.

By default, Qdrant rescores results for:

- Binary quantization
- TurboQuant `bits1`
- TurboQuant `bits1_5`
- TurboQuant `bits2`

Other quantization methods don't rescore by default. To change this default for a query, use the `rescore` search parameter.

#### Oversampling {version="1.3.0"}

When Qdrant rescores, the `oversampling` search parameter defines how many candidates it pre-selects using the quantized vectors and then rescores using the original vectors:

$$ \text{Number of candidates to rescore} = \text{oversampling} \times \text{limit} $$

Use `oversampling` to tune the tradeoff between search speed and search quality at query time. A higher value rescores more candidates, which improves accuracy but makes search slower, especially when the original vectors are on disk.

By default, Qdrant rescores per shard, as described in [Rescoring Strategy](#rescoring-strategy). For example, if `oversampling` is 2.4 and `limit` is 100, Qdrant pre-selects 240 candidates per shard using the quantized vectors, rescores them, and returns the top 100.

#### Rescoring Strategy {version="1.21.0"}

By default, Qdrant rescores per shard for collections created on version 1.21 or later, and per segment for collections created before version 1.21, including collections recovered from older snapshots. Use the `rescoring_strategy` collection setting to control this behavior:

- `by_shard` - Each segment returns its best candidates by quantized score. The shard keeps the best `oversampling` × `limit` of them and rescores only those with the original vectors.
- `by_segment` - Each segment rescores `oversampling` times the number of results it returns. A shard with many segments rescores many more vectors than `oversampling` × `limit`.
- `auto` - Works like `by_shard`, except that a segment whose original vectors are kept in RAM can rescore its own share of the candidates right away, which skips the separate rescoring step for the shard.

You can set `rescoring_strategy` when you create a collection, and change it at any time. The change applies to the next search and doesn't rebuild any indexes. For example, to switch a collection created before version 1.21 to `auto`:

{{< code-snippet path="/documentation/headless/snippets/update-collection/rescoring-strategy/" >}}

Because `by_segment` rescores more vectors, recall can drop when you switch a collection to `auto` or `by_shard`. If it does, raise `oversampling`.

## Quantization Tips

### Accuracy Tuning

In this section, we will discuss how to tune the search precision.
The fastest way to understand the impact of quantization on the search quality is to compare the search results with and without quantization.

In order to disable quantization, you can set `ignore` to `true` in the search request:

{{< code-snippet path="/documentation/headless/snippets/query-points/with-ignored-quantization/" >}}

- **Adjust the quantile parameter**: The quantile parameter in scalar quantization determines the quantization bounds.
By setting it to a value lower than 1.0, you can exclude extreme values (outliers) from the quantization bounds.
For example, if you set the quantile to 0.99, 1% of the extreme values will be excluded.
By adjusting the quantile, you find an optimal value that will provide the best search quality for your collection.

- **Enable rescoring**: Qdrant can re-evaluate top-k search results using the original vectors. While this can improve search quality, it may decrease search speed, especially if the original vectors are stored on disk. In such cases, it is recommended to disable rescoring. By default, rescoring is only enabled for four quantization methods: binary quantization, TurboQuant 1 Bit, TurboQuant 1.5 Bit, and TurboQuant 2 Bit. Other quantization methods do not rescore by default.

### Memory and Speed Tuning

<aside role="status">
This section covers the <code>memory</code> parameter introduced in Qdrant v1.19. If you're using an older version, see the <a href="/documentation/ops-configuration/memory-tiers/#legacy-settings">Legacy Settings</a> section for how to map the new parameter to the old ones.
</aside>

The memory usage and speed of the search process can be tuned by choosing a [memory tier](/documentation/ops-configuration/memory-tiers/) for the original and quantized vectors. There are three possible memory tier configurations:

- **Original cached, quantized in RAM** - the original vectors are cached and the quantized vectors are pinned in RAM. This is the fastest mode, but requires enough RAM to hold both. This is the default.

- **Original cold, quantized pinned** - a hybrid mode that provides a good balance between speed and memory usage. It is recommended if you are aiming to shrink the memory footprint while keeping the search speed.

  This mode is enabled by setting the original vectors' `memory` to `cold` and the quantized vectors' `memory` to `pinned`:\
{{< code-snippet path="/documentation/headless/snippets/create-collection/turbo-quantization-in-ram/" >}}

  **Note**: These examples also set the [`turbo4`](/documentation/manage-data/vectors/#turbo4) datatype on the original vectors, which stores each dimension as a 4-bit value instead of a full 32-bit float. This shrinks the on-disk footprint further, but it can reduce recall and search quality. Weigh these trade-offs before you use `turbo4` in your setup. The memory tier itself is set by the `memory` parameters alone, so you can use this mode without `turbo4`.

  In this scenario, the number of disk reads may play a significant role in the search speed.
  In a system with high disk latency, the re-scoring step may become a bottleneck.

  To decide when a growing collection needs this mode and how to measure what rescoring reads from disk, see [When Your Collection Outgrows RAM](/documentation/search-tuning/when-your-collection-outgrows-ram/).

  Consider disabling `rescore` to improve the search speed:\
{{< code-snippet path="/documentation/headless/snippets/query-points/with-disabled-rescoring/" >}}

- **All cold** - both the original and quantized vectors are stored on disk. This mode achieves the smallest memory footprint, but at the cost of search speed.

  It is recommended to use this mode if you have a large collection and fast storage (e.g. SSD or NVMe).

  This mode is enabled by setting both the original and quantized vectors' `memory` to `cold`:\
{{< code-snippet path="/documentation/headless/snippets/create-collection/quantization-on-disk/" >}}
