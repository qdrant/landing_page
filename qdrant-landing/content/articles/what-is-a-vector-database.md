---
title: "What Is a Vector Database?"
draft: false
short_description: See how a vector database finds similar items and when to use one.
description: Learn what a vector database stores, how similarity search works, and when to use one for recommendations or RAG.
preview_dir: /articles_data/what-is-a-vector-database/preview
weight: 30
social_preview_image: /articles_data/what-is-a-vector-database/preview/social_preview.png
date: 2024-10-09T09:29:33-03:00
lastmod: 2026-12-08
aliases: [ /blog/what-is-a-vector-database/ ]
author: Sabrina Aquino & Chadha Sridi
featured: true 
tags: 
  - vector-search
  - vector-database
  - embeddings
category: vector-search-fundamentals
---

A **vector database** stores embeddings, which are lists of numbers that represent text, images, or other data. It compares a query vector with stored vectors to find similar items. That lets AI applications recommend products or find relevant passages for a chatbot, even when the query uses different words.

## An Introduction to Vector Databases

Most of the millions of terabytes of data we generate each day is **unstructured**. Think of the meal photos you snap, the PDFs shared at work, or the podcasts you save but may never listen to. None of it fits neatly into rows and columns.

Unstructured data lacks a strict format or schema, making it challenging for conventional databases to manage. Yet, this unstructured data holds immense potential for **AI**, **machine learning**, and **modern search engines**.

### The Challenge with Traditional Databases

Traditional [OLTP](https://www.ibm.com/topics/oltp) and [OLAP](https://www.ibm.com/topics/olap) databases have been the backbone of data storage for decades. They are great at managing structured data with well-defined schemas, like `name`, `address`, `phone number`, and `purchase history`.

{{< island path="content/headless/what-is-a-vector-database/figure" ratio="640 / 212" title="OLTP databases store data by row; OLAP databases store it by column. Both expect structured data with a fixed schema." >}}
![Two tables with the same columns and rows: the OLTP table groups cells by row, the OLAP table groups cells by column](/articles_data/what-is-a-vector-database/oltp-vs-olap.svg)
{{< /island >}}

But when data can't be easily categorized, like the content inside a PDF file, things start to get complicated.

You can always store the PDF file as raw data, perhaps with some metadata attached. However, the database still wouldn’t be able to understand what's inside the document, categorize it, or even search for the information that it contains.

Also, this applies to more than just PDF documents. Think about the vast amounts of text, audio, and image data you generate every day. If a database can’t grasp the **meaning** of this data, how can you search for or find relationships within the data?

{{< island path="content/headless/what-is-a-vector-database/figure" ratio="640 / 224" title="A vector database stores points: each has an ID, a vector, and a payload." >}}
![Rows of points, each with an id, a vector of many dimensions, and a payload](/articles_data/what-is-a-vector-database/vector-database-structure.svg)
{{< /island >}}

This is where vector databases come in. They index and query unstructured data as **vectors** that capture patterns and relationships, enabling applications to search and retrieve information based on meaning rather than exact matches.

## Traditional Databases vs Vector Databases

Traditional and vector databases aren't rivals; they solve different problems. The table below shows how they compare across data structure, query method, and typical use cases.

| **Feature**         | **OLTP Database**       | **OLAP Database**             | **Vector Database**                        |
|---------------------|--------------------------------------|--------------------------------------------|--------------------------------------------|
| **Data Structure**   | Rows and columns                    | Rows and columns                           | Vectors                                    |
| **Type of Data**     | Structured                          | Structured/Partially Unstructured          | Unstructured                               |
| **Query Method**     | SQL-based (Transactional Queries)   | SQL-based (Aggregations, Analytical Queries) | Vector Search (Similarity-Based)           |
| **Storage Focus**    | Schema-based, optimized for updates | Schema-based, optimized for reads          | Context and Semantics                      |
| **Performance**      | Optimized for high-volume transactions | Optimized for complex analytical queries   | Optimized for unstructured data retrieval  |
| **Use Cases**        | Inventory, order processing, CRM    | Business intelligence, data warehousing    | Similarity search, recommendations, RAG, anomaly detection. |

### When Do You Need a Vector Database?

If you already use Postgres and want to search for similar items alongside relational data, try [pgvector](https://github.com/pgvector/pgvector). Consider a dedicated vector database when you need to scale search separately or need retrieval features your current setup lacks. Try both with your actual queries and filters, then compare latency and how many relevant items each returns.

## What Is a Vector?

When a machine needs to process unstructured data - an image, a piece of text, or an audio file, it first has to translate that data into a format it can work with: **vectors**.

> A **vector** is a numerical representation of data in a **multi-dimensional space** that captures the **context** and **semantics** of data.

These numbers are generated by **embedding models**, such as deep learning algorithms, and capture the essential patterns or relationships within the data. That's why the term **embedding** is often used interchangeably with vector when referring to the output of these models.

To represent textual data, for example, an embedding will encapsulate the nuances of language, such as semantics and context within its dimensions.

For that reason, when comparing two similar sentences, their embeddings will turn out to be very similar, because they have similar **linguistic elements**.

{{< island path="content/headless/what-is-a-vector-database/figure" ratio="640 / 230" title="An embedding model turns text into a vector, and similar sentences get similar vectors. Values are illustrative." >}}
![Two similar sentences pass through one embedding model and produce vectors with nearly identical values](/articles_data/what-is-a-vector-database/embedding-similarity.svg)
{{< /island >}}

That’s the beauty of embeddings. The complexity of the data is distilled into something that can be compared across a multi-dimensional space.

## The Vector Search Workflow

Before diving into the individual concepts, it helps to see the full picture. Regardless of the use case, the underlying vector search workflow consists of two complementary paths: the **ingestion path**, where data is processed and stored as vectors, and the **query path**, where user queries are matched against the stored vectors.

### Ingestion Path

1. **Generate embeddings:** An embedding model converts raw data into vectors that capture its semantic meaning.

2. **Store and index the vectors:** The vectors, along with any associated metadata, are stored in the vector database, which builds an index for efficient similarity search.

### Query Path

3. **Embed the query:** When a user submits a search query, the same embedding model converts it into a vector.

4. **Search for similar vectors:** The vector database compares the query vector against the indexed vectors and returns the closest matches, ranked by similarity.

5. **Power your application:** The retrieved results can then be used in applications such as semantic search, recommendation systems, anomaly detection, and Retrieval-Augmented Generation (RAG).

{{< island path="content/headless/what-is-a-vector-database/figure" ratio="768 / 536" title="Source data is embedded and sent to Qdrant, which stores, indexes, and retrieves it for your application. At query time, the query vector is matched against its nearest neighbors with a distance metric to return the top-k results." >}}
![Top band: source data such as documents, images, video, and audio goes through an embedding model into dense embeddings, which are sent to Qdrant for storage, indexing, and retrieval, and results return to an application. Bottom band: the query vector for red shoes is placed in the vector space, its nearest neighbors are found with a distance metric such as cosine or Euclidean, and the top-k results are returned](/articles_data/what-is-a-vector-database/workflow.svg)
{{< /island >}}

Say you search for "boots for hiking in the rain." In a test with six sample products[^sample-catalog], a keyword search for "boots OR hiking OR rain" missed "Waterproof trail footwear." With [BAAI/bge-small-en-v1.5](https://huggingface.co/BAAI/bge-small-en-v1.5) embeddings and exact cosine search in Qdrant, it ranked first. It was out of stock, so adding an in-stock filter put "All-weather trekking shoes" first.

[^sample-catalog]: The sample titles were "Waterproof trail footwear," "All-weather trekking shoes," "Canvas walking sneakers," "Fleece hiking socks," "Leather Chelsea boots," and "Rain shell jacket." Only "Waterproof trail footwear" was out of stock. The test used SQLite FTS5, FastEmbed 0.8.0, and the Qdrant Python client 1.20.0 in local mode.

## Common Applications of Vector Search

Vector search enables a wide range of applications by allowing systems to retrieve information based on meaning rather than exact matches. Some of the most common use cases include:

| **Use Case**                     | **How It Works**                                                                                      | **Examples**                                             |
|-----------------------------------|------------------------------------------------------------------------------------------------------|-----------------------------------------------------------|
| **Similarity Search**             | Finds similar data points using vector distances                                                    | Find similar product images, retrieve documents based on themes, discover related topics |
| **Anomaly Detection**             | Identifies outliers based on deviations in vector space                                               | Detect unusual user behavior in banking, spot irregular patterns |
| **Recommendation Systems**        | Uses vector embeddings to learn and model user preferences                                    | Personalized movie or music recommendations, e-commerce product suggestions |
| **RAG (Retrieval-Augmented Generation)** | Combines vector search with large language models (LLMs) for contextually relevant answers                     | Customer support, auto-generate summaries of documents, research reports |
| **Multimodal Search**             | Search across different types of data like text, images, and audio in a single query.                  | Search for products with a description and image, retrieve images based on audio or text |
| **Voice & Audio Recognition**     | Uses vector representations to recognize and retrieve audio content                                 | Speech-to-text transcription, voice-controlled smart devices, identify and categorize sounds |
| **Knowledge Graph Augmentation**  | Links unstructured data to concepts in knowledge graphs using vectors                        | Link research papers to related studies, connect customer reviews to product features, organize patents by innovation trends|

## The Architecture of a Vector Database

> A quick note on naming. You'll almost always hear these systems called vector databases, but the term is a little misleading. Traditional databases like Postgres or MySQL are built on ACID principles: transactions, strong consistency, and atomicity. Most "vector databases" aren't databases in that sense. They're really **vector search engines**, designed for horizontal scalability, low-latency queries, and high availability. Those priorities lead to different architectural decisions that are not reproducible in general-purpose databases. The label vector database stuck for marketing reasons, so we use it throughout this article, but vector search engine is the more accurate description.

A vector database is made of multiple different entities and relations. Let's understand a bit of what's happening here:
{{< island path="content/headless/what-is-a-vector-database/figure" ratio="768 / 638" title="Programmers reach Qdrant through client libraries. Storage holds collections, each with a distance metric, made of points with an ID, a vector, and a payload. ML engineers train the models that produce those vectors." >}}
![Programmers use Python, Rust, Go, and TypeScript clients to reach Qdrant. In storage, three collections each use a distance metric such as Euclidean distance, dot product, or cosine similarity; a collection holds points made of an idx, a vector, and a payload with fields such as species, URL, color, and fluffiness. ML engineers use data and Python files to train a deep learning model that classifies images as husky, cat, or hairy coo](/articles_data/what-is-a-vector-database/architecture.svg)
{{< /island >}}

### Points
[Points](https://qdrant.tech/documentation/manage-data/points/) are the core units of data stored and retrieved. They are the central entity that Qdrant operates with.

There are three key elements that form a point: the **ID**, one or more **vector(s)**, and the **payload**. 
Each one of these parts plays an important role in how a point is stored, retrieved, and interpreted. Let's see how. 

#### 1. The ID: The Point's Unique Identifier

Just like in a relational database, each point in a vector database gets a unique ID that ensures it can be easily found later. In Qdrant, you provide the ID when you add a point, as either a 64-bit unsigned integer or a UUID. If you bulk-load data with the Python client's `upload_collection` method and leave the IDs out, the client generates random UUIDs for you.

While the ID itself doesn't play a part in the similarity search (which operates on the vector's numerical data), it is essential for associating the vector with its corresponding "real-world" data, whether that’s a document, an image, or a sound file. 

After a search is performed and similar vectors are found, their IDs are returned. These can then be used to **fetch additional details or metadata** tied to the result. 

#### 2. The Vector(s): One or More Representations of the Data

The vector is the numerical representation that powers similarity search (see [What Is a Vector?](#what-is-a-vector)).

It is possible to attach more than one vector to a single point. In Qdrant we call these **named vectors**.

With named vectors, one point can hold several vectors, each with its own name, dimensionality, and distance metric. 

This lets you store multiple representations of the same object side by side, for example a **dense** and a **sparse** vector for the same piece of text, or separate embeddings for an image and its caption. At search time you can combine these representations to power [hybrid search](#hybrid-search).


#### 3. The Payload: Adding Context with Metadata

Sometimes you're going to need more than just numbers to fully understand or refine a search. While the vectors capture the essence of the data, the payload holds **metadata** for structured information.

It could be textual data like descriptions, tags, categories, or it could be numerical values like dates or prices. This extra information is vital when you want to filter or rank search results based on criteria that aren’t directly encoded in the vector.

> This metadata is invaluable when you need to apply additional **filters** or **sorting** criteria. 

For example, if you’re searching for a picture of a dog, the vector helps the database find images that are visually similar. But let's say you want results showing only images taken within the last year, or those tagged with “vacation.”

{{< island path="content/headless/what-is-a-vector-database/figure" ratio="640 / 298" title="A payload filter keeps only photos taken in the last year, so the nearest neighbors come only from points that match." >}}
![Photos in vector space; older photos are hollow and filtered out, and the query's three nearest neighbors are chosen from photos taken in the last year](/articles_data/what-is-a-vector-database/filtering-example.svg)
{{< /island >}}

The payload can help you narrow down those results by ignoring vectors that don't match your filtering criteria. If you want the full picture of how filtering works in Qdrant, check out our [Complete Guide to Filtering.](https://qdrant.tech/documentation/search-design/vector-search-filtering/)

### Collections

A [collection](https://qdrant.tech/documentation/manage-data/collections/) is essentially a set of points that you can search over together. Within a collection, vectors of the same name must share the same dimensionality and be compared with a single distance metric. 
Avoid creating multiple collections unless necessary; instead, consider techniques like **sharding** for scaling across nodes or **multitenancy** for handling different use cases within the same infrastructure.

### Distance Metrics 

These metrics define how similarity between vectors is calculated. The choice of distance metric is made when creating a collection and the right choice depends on the type of data you’re working with and how the vectors were created. Here are the three most common distance metrics:

- **Euclidean Distance:** The straight-line path. It’s like measuring the physical distance between two points in space. Pick this one when the actual distance (like spatial data) matters.

- **Cosine Similarity:** This one is about the angle, not the length. It measures how two vectors point in the same direction, so it works well for text or documents when you care more about meaning than magnitude. For example, if two things are *similar*, *opposite*, or *unrelated*:

{{< island path="content/headless/what-is-a-vector-database/figure" ratio="640 / 190" title="Cosine similarity depends on the angle between vectors, not their length." >}}
![Three pairs of vectors A and B: similar with a small angle, unrelated at a right angle, and opposite pointing in opposite directions](/articles_data/what-is-a-vector-database/cosine-sim.svg)
{{< /island >}}

- **Dot Product:** This looks at how much two vectors align. It’s popular in recommendation systems where you're interested in how much two things “agree” with each other.

### RAM-Based and Memmap Storage

Qdrant persists all collection data to disk. Starting with Qdrant v1.19, the `memory` parameter controls caching behavior for each supported data structure and replaces the deprecated `on_disk` setting. The `cached` and `cold` tiers use memory-mapped files.

By default, dense vectors use `cached`: Qdrant preloads them into the operating system's page cache at startup. The OS can evict those pages under memory pressure.

With `cold`, Qdrant skips preloading. Pages are read from disk when accessed and cached by the OS, which can increase query latency. To configure dense vectors this way when creating a collection, set `"memory": "cold"` within their vector configuration.

```python
from qdrant_client import QdrantClient, models

client = QdrantClient(url='http://localhost:6333')

client.create_collection(
    collection_name="{collection_name}",
    vectors_config=models.VectorParams(
        size=768, distance=models.Distance.COSINE, memory=models.Memory.COLD
    ),
)
```

For other configurations like `hnsw_config.memory` or `memmap_threshold`, see the Qdrant documentation for [Storage.](https://qdrant.tech/documentation/manage-data/storage/)

### SDKs

Qdrant offers a range of SDKs. You can use the programming language you're most comfortable with, whether you're coding in [Python](https://github.com/qdrant/qdrant-client), [Go](https://github.com/qdrant/go-client), [Rust](https://github.com/qdrant/rust-client), [JavaScript/TypeScript](https://github.com/qdrant/qdrant-js), [C#](https://github.com/qdrant/qdrant-dotnet) or [Java](https://github.com/qdrant/java-client).

## The Core Functionalities of Vector Databases

When you think of a traditional database, the operations are familiar: you **create**, **read**, **update**, and **delete** records. These are the fundamentals. And guess what? In many ways, vector databases work the same way, but the operations are translated for the complexity of vectors.

### 1. Indexing

Indexing your vectors is like creating an entry in a traditional database. But for vector databases, this step is very important. Vectors need to be indexed in a way that makes them easy to search later on. 

#### 1.1 HNSW Indexing
**HNSW** (Hierarchical Navigable Small World) is a powerful indexing algorithm that most vector databases rely on to organize vectors for fast and efficient search.

It builds a multi-layered graph, where each vector is a node and connections represent similarity. The higher layers connect broadly similar vectors, while lower layers link vectors that are closely related, making searches progressively more refined as they go deeper.

{{< island path="content/headless/what-is-a-vector-database/figure" ratio="640 / 312" title="HNSW stacks layers from few points to all points. A search enters at the top layer, moves to the closest point on each layer, and drops down until it reaches the nearest neighbor of the query on layer 0." >}}
![Three HNSW layers with links; a red path runs from the entry point on layer 2, drops through layer 1, and ends at the point nearest the query on layer 0](/articles_data/what-is-a-vector-database/hnsw-indexing.svg)
{{< /island >}}

When you run a search, HNSW starts at the top, quickly narrowing down the search by hopping between layers. It focuses only on relevant vectors as it goes deeper, refining the search with each step.

#### 1.2 Payload Indexing

In Qdrant, indexing is modular. You can configure indexes for **both vectors and payloads independently**. The payload index is responsible for optimizing filtering based on metadata. Each payload index is built for a specific field and allows you to quickly filter vectors based on specific conditions.

{{< island path="content/headless/what-is-a-vector-database/figure" ratio="640 / 298" title="With a payload index, the search follows only links through points that match the filter." >}}
![A small HNSW graph: solid points match the payload filter and hollow points with dashed links are filtered out; a red search path runs from the entry point through matching points only to the result next to the query](/articles_data/what-is-a-vector-database/hnsw-search.svg)
{{< /island >}}

You need to build the payload index for **each field** you'd like to search. The magic here is in the combination: HNSW finds similar vectors, and the payload index makes sure only the ones that fit your criteria come through. Learn more about Qdrant's [Filterable HNSW](https://qdrant.tech/articles/filterable-hnsw/) and why it was built like this.

> Combining [full-text search](https://qdrant.tech/documentation/manage-data/indexing/#full-text-index) with vector-based search gives you even more versatility. You can simultaneously search for conceptually similar documents while ensuring specific keywords are present, all within the same query.

### 2. Searching: Approximate Nearest Neighbors (ANN) Search

Similarity search allows you to search by **meaning**. This way you can do searches such as similar songs that evoke the same mood, finding images that match your artistic vision, or even exploring emotional patterns in text.

{{< island path="content/headless/what-is-a-vector-database/figure" ratio="640 / 296" title="Words with similar meanings end up close together in vector space, so a query such as gorgeous lands next to its nearest neighbors in meaning." >}}
![Three clusters of words, positive, negative, and neutral; the query gorgeous sits next to the positive cluster and links to attractive, lovely, and beautiful](/articles_data/what-is-a-vector-database/word-clusters.svg)
{{< /island >}}

The way it works is, when the user queries the database, this query is also converted into a vector. The algorithm quickly identifies the area of the graph likely to contain vectors closest to the **query vector**.

The search then moves down progressively narrowing down to more closely related and relevant vectors. Once the closest vectors are identified at the bottom layer, these points translate back to actual data, representing your **top-scored documents**.

### 3. Updating Points: Real-Time and Bulk Adjustments

Data isn't static, and neither are vectors. Keeping your points up to date is crucial for maintaining relevance in your searches.

Point updates don’t always need to happen instantly, but when they do, Qdrant handles real-time modifications efficiently with a simple API call:

```python
client.upsert(
    collection_name='product_collection',
    points=[PointStruct(id=product_id, vector=new_vector, payload=new_payload)]
)
```

For large-scale changes, like re-indexing vectors after a model update, batch updating allows you to update multiple points in one operation without impacting search performance:

```python
batch_of_updates = [
    PointStruct(id=product_id_1, vector=updated_vector_1, payload=new_payload_1),
    PointStruct(id=product_id_2, vector=updated_vector_2, payload=new_payload_2),
    # Add more points...
]

client.upsert(
    collection_name='product_collection',
    points=batch_of_updates
)
```

### 4. Deleting Points: Managing Outdated and Duplicate Data

Efficient vector management is key to keeping your searches accurate and your database lean. Deleting points that represent outdated or irrelevant data, such as expired products, old news articles, or archived profiles, helps maintain both performance and relevance.

In Qdrant, removing points is straightforward, requiring only the point IDs to be specified:

```python
client.delete(
    collection_name='data_collection',
    points_selector=[point_id_1, point_id_2]
)
```
You can use deletion to remove outdated data, clean up duplicates, and manage the lifecycle of vectors by automatically deleting them after a set period to keep your dataset relevant and focused.


## Hybrid Search 

Sometimes context alone isn’t enough. Sometimes you need precision, too. Dense vectors (embeddings we've talked about so far) are fantastic when you need to retrieve results based on the context or meaning behind the data. Sparse vectors are useful when you also need **keyword or specific attribute matching**.

> With hybrid search you don’t have to choose one over the other and use both to get searches that are more **relevant** and **filtered**. 

### Dense vs. Sparse Vectors

Dense and sparse vectors represent data in fundamentally different ways, and each excels at a different type of retrieval. Understanding their strengths and limitations explains why combining them can produce better search results than relying on either approach alone.

#### 1. Dense Vectors

Dense vectors are, quite literally, dense with information. Every element in the vector contributes to the **semantic meaning**, **relationships** and **nuances** of the data. The embedding vectors in [What Is a Vector?](#what-is-a-vector) are dense vectors.

Each number holds weight. Together, they convey the overall meaning of the text, and are better for identifying contextually similar items, even if the words don’t match exactly.

#### 2. Sparse Vectors

Sparse vectors operate differently. They focus only on the essentials. In most sparse vectors, a large number of elements are zeros. When a feature or token is present, it’s marked; otherwise, zero. 

In the image, you can see a sentence, *“I love Vector Similarity,”* broken down into tokens like *“i,” “love,” “vector”* through tokenization. Each token is assigned a unique `ID` from a large vocabulary. For example, *“i”* becomes `193`, and *“vector”* becomes `15012`.

{{< island path="content/headless/what-is-a-vector-database/figure" ratio="640 / 306" title="A tokenizer, a vocabulary, and a lexical model turn a sentence into token IDs with weights." >}}
![A tokenizer splits I love Vector Similarity into tokens, a vocabulary maps them to IDs, and a lexical model assigns each ID a weight](/articles_data/what-is-a-vector-database/sparse-vector.svg)
{{< /island >}}

Sparse vectors are used for **exact matching** and specific token-based identification. The values on the right, such as `193: 0.04` and `9182: 0.12`, are the scores or weights for each token, showing how relevant or important each token is in the context. The final result is a sparse vector:

```json
{
   193: 0.04,
   9182: 0.12,
   15012: 0.73,
   6731: 0.69,
   454: 0.21
}
```

Everything else in the vector space is assumed to be zero.

Sparse vectors are ideal for tasks like **keyword search** where you need to check for the presence of specific tokens without needing to capture the full meaning or context. They are suited for exact matches within the **data itself**.

> Unlike dense vectors, which are indexed using HNSW, sparse vectors use a different indexing structure called an **inverted index**. An inverted index maps each non-zero dimension (token ID) to the vectors that contain it, along with the corresponding weights. At query time, only vectors sharing non-zero dimensions with the query are considered and scored using **dot product** based on their overlapping terms.

### Fusion

Qdrant uses **fusion** techniques to blend results from multiple search methods, such as dense and sparse. Some methods, like Distribution-Based Score Fusion (DBSF), first **normalize** each method's scores; others work on ranks alone. One common approach is **Reciprocal Rank Fusion (RRF)**, where results from different methods are merged, giving higher importance to items ranked highly by both methods.

{{< island path="content/headless/what-is-a-vector-database/figure" ratio="640 / 286" title="One Query API call runs a sparse and a dense prefetch, then RRF merges their rankings. Documents ranked high by both, like doc A and doc C, rise to the top." >}}
![Inside the Query API, sparse prefetch ranks doc C, A, D and dense prefetch ranks doc A, B, C; RRF fuses them into A, C, B, D](/articles_data/what-is-a-vector-database/fusion.svg)
{{< /island >}}

### How to Use Hybrid Search in Qdrant
Qdrant makes it easy to implement hybrid search through its Query API. Here’s how you can make it happen in your own project:

**Example Hybrid Query:**

```python
client.query_points(
    collection_name="{collection_name}",
    prefetch=[
        models.Prefetch(
            query=models.SparseVector(indices=[1, 42], values=[0.22, 0.8]),
            using="sparse",
            limit=20,
        ),
        models.Prefetch(
            query=[0.01, 0.45, 0.67],  # <-- dense vector
            using="dense",
            limit=20,
        ),
    ],
    query=models.RrfQuery(rrf=models.Rrf()),
)

```
This is just a simple example and there's so much more you can do with it. See our complete [article on Hybrid Search](https://qdrant.tech/documentation/search-tuning/hybrid-search/) guide to see what's happening behind the scenes and all the possibilities when building a hybrid search system.

## Quantization

As your vector dataset grows larger, so do the memory and compute demands of searching through it. Quantization compresses vectors into a more compact form that is cheaper to store and faster to compare, trading a small amount of precision for large gains in efficiency.

Qdrant 1.18 ships [**TurboQuant**](https://qdrant.tech/articles/turboquant-quantization/), a rotation-based vector quantization method from Google Research, with extensions that make it work on real production embeddings.

Instead of storing each dimension of your vectors at full 32-bit precision, quantization compresses it down to just a few bits. TurboQuant's 4-bit variant gives you 8x compression, half the memory of Scalar Quantization, with recall within about 2 percentage points of it on most datasets we benchmarked and higher on some. 
When you need to squeeze memory further, the 2-bit and 1-bit variants push the compression rate to 16x and 32x, and delivered higher recall than Binary Quantization at the same storage budget on every dataset in our benchmarks. Results depend on the embedding model, so test on a subset of your own data first.

{{< chart id="turboquant/at-a-glance-4bit" caption="float32 baseline, SQ (4x compression), and TurboQuant 4-bit (8x compression)." >}}

You can set up quantization using the `quantization_config` parameter when creating a new collection:

```python
client.create_collection(
    collection_name="{collection_name}",
    vectors_config=models.VectorParams(
        size=1536,
        distance=models.Distance.COSINE
    ),

    # Enable TurboQuant (4-bit by default)
    quantization_config=models.TurboQuantization(
        turbo=models.TurboQuantQuantizationConfig(
            memory=models.Memory.PINNED,  # Keep quantized vectors in RAM for faster access
        ),
    ),
)
```

Qdrant keeps both the original and the quantized vectors. To save RAM, set `memory=models.Memory.COLD` in `vectors_config` so the originals stay on disk, while the pinned quantized vectors stay in RAM for fast search.

TurboQuant isn't the only option. [**Binary Quantization**](https://qdrant.tech/documentation/manage-data/quantization/#binary-quantization) is the most aggressive choice for speed, converting each dimension to a single bit so that search speeds can improve by up to 40x with memory reduced by 32x, at an accuracy cost that oversampling and rescoring can recover. [**Scalar Quantization**](https://qdrant.tech/documentation/manage-data/quantization/#scalar-quantization) and [**Product Quantization**](https://qdrant.tech/documentation/manage-data/quantization/#product-quantization) round out the alternatives. Check out our [Vector Quantization guide](https://qdrant.tech/articles/what-is-vector-quantization/) for a full breakdown and tips on **optimizing performance** for your use case.

## Distributed Deployment 

When thinking about scaling, the key factors to consider are **fault tolerance**, **load balancing**, and **availability**. One node, no matter how powerful, can only take you so far. Eventually, you'll need to spread the workload across multiple machines to ensure the system remains fast and stable.

### Sharding: Distributing Data Across Nodes

In a distributed Qdrant cluster, data is split into smaller units called **shards**, which are distributed across different nodes. This helps balance the load and ensures that queries can be processed in parallel.

Each collection can be split into non-overlapping subsets, which are then managed by different nodes.

{{< island path="content/headless/what-is-a-vector-database/figure" ratio="640 / 224" title="Each node holds a different shard of the collection. Raft consensus keeps every node's view of the cluster in sync, including where each shard lives." >}}
![Three nodes each hold one shard of a collection, and all take part in Raft consensus, which tracks peers and their URIs, collections, shard-to-peer placement, shard status, and transfer status](/articles_data/what-is-a-vector-database/raft.svg)
{{< /island >}}

**Raft Consensus** ensures that all the nodes stay in sync and have a consistent view of the data. Each node knows where every shard is, and Raft ensures that all nodes are in sync. If one node fails, the others know where the missing data is located and can take over.

By default, the number of shards in your Qdrant system matches the number of nodes in your cluster. But if you need more control, you can choose the `shard_number` manually when creating a collection.

```python
client.create_collection(
    collection_name="{collection_name}",
    vectors_config=models.VectorParams(size=300, distance=models.Distance.COSINE),
    shard_number=4, # Custom number of shards
)
```

There are two main types of sharding:

1. **Automatic Sharding:** Points (vectors) are automatically distributed across shards using consistent hashing. Each shard contains non-overlapping subsets of the data. 
2. **User-defined Sharding:** Specify how points are distributed, enabling more control over your data organization, especially for use cases like **multitenancy**, where each tenant (a user, client, or organization) has their own isolated data. 

Each shard is divided into **segments**. They are a smaller storage unit within a shard, storing a subset of vectors and their associated payloads (metadata). When a query is executed, Qdrant searches the segments in parallel and merges their results.

{{< island path="content/headless/what-is-a-vector-database/figure" ratio="640 / 184" title="A collection is split into shards, and each shard is split into segments that store a subset of its vectors and payloads." >}}
![A collection with two shards, each divided into three segments](/articles_data/what-is-a-vector-database/shard-segments.svg)
{{< /island >}}

### Replication: High Availability and Data Integrity

You don’t want a single failure to take down your system, right? Replication keeps multiple copies of the same data across different nodes to ensure **high availability**.

In Qdrant, **Replica Sets** manage these copies of shards across different nodes. If one replica becomes unavailable, others are there to take over and keep the system running. Whether the data is local or remote is mainly influenced by how you've configured the cluster.

{{< island path="content/headless/what-is-a-vector-database/figure" ratio="640 / 426" title="A replica set manages replicas of the same shard. On each node, it contains an optional local shard and remote-shard proxies that forward requests over gRPC to replicas on other nodes." >}}
![Replica set with a local shard and a remote-shard proxy. The proxy forwards requests to the corresponding shard replica on another node over gRPC using a connection pool. The local shard contains a write-ahead log, segments, and an optimizer. Each segment contains an ID mapping, vector storage and indexes, and payload storage and indexes.](/articles_data/what-is-a-vector-database/replication-diagram.svg)
{{< /island >}}

When a query is made, if the relevant data is stored locally, the local shard handles the operation. If the data is on a remote shard, it’s retrieved via gRPC.

You can control how many copies you want with the `replication_factor`. For example, creating a collection with 4 shards and a replication factor of 2 will result in 8 physical shards distributed across the cluster:

```python
client.create_collection(
    collection_name="{collection_name}",
    vectors_config=models.VectorParams(size=300, distance=models.Distance.COSINE),
    shard_number=4,
    replication_factor=2, 
)
```

We recommend using sharding and replication together so that your data is both split across nodes and replicated for availability. 

For more details on features like **user-defined sharding, node failure recovery**, and **consistency guarantees**, see our guide on [Distributed Deployment.](https://qdrant.tech/documentation/scaling/distributed_deployment/)

## Multitenancy: Data Isolation for Multi-Tenant Architectures

Sharding efficiently distributes data across nodes, while replication guarantees redundancy and fault tolerance. But what happens when you’ve got multiple clients or user groups, and you need to keep their data isolated within the same infrastructure?

**Multitenancy** allows you to keep data for different tenants (users, clients, or organizations) isolated within a single cluster. Instead of creating separate collections for `Tenant 1` and `Tenant 2`, you store their data in the same collection but tag each vector with a `group_id` to identify which tenant it belongs to.

{{< island path="content/headless/what-is-a-vector-database/figure" ratio="640 / 520" title="Both tenants share the tenant_data collection. The group_id payload separates their points logically, and the shard key places each tenant's points in its own shard." >}}
![The tenant_data collection with two isolation layers: points 1 and 2 carry group_id tenant_1 and point 3 carries tenant_2, and the shard key selector sends points 1 and 2 to shard 1, canada, and point 3 to shard 2, germany](/articles_data/what-is-a-vector-database/multitenancy.svg)
{{< /island >}}

In a self-hosted deployment, custom sharding also allows you to keep `Tenant 1`’s data in Shard 1 on a node in Canada, while `Tenant 2`’s data is stored in Shard 2 on a node in Germany (perhaps to keep EU personal data in the EU and simplify GDPR compliance). To do this, you run nodes in both regions and move each shard to the node in its region. Note that cross-region coordination adds latency. Qdrant Cloud doesn't currently support multi-region clusters, so there you would create a cluster in each region, each with its own collection.

To implement this, create the collection with custom sharding, add a shard key per region, and index `group_id` as the tenant field:

```python
client.create_collection(
    collection_name="tenant_data",
    vectors_config=models.VectorParams(size=768, distance=models.Distance.COSINE),
    # number of physical shards per shard key, not the number of shard keys
    shard_number=1,
    sharding_method=models.ShardingMethod.CUSTOM,
)
client.create_shard_key("tenant_data", "canada")
client.create_shard_key("tenant_data", "germany")

client.create_payload_index(
    collection_name="tenant_data",
    field_name="group_id",
    field_schema=models.KeywordIndexParams(
        type=models.KeywordIndexType.KEYWORD,
        is_tenant=True,
    ),
)
```

Then tag each vector with a tenant-specific `group_id` during the upsert operation:

```python
client.upsert(
    collection_name="tenant_data",
    points=[models.PointStruct(
        id=2, 
        payload={"group_id": "tenant_1"}, 
        vector=embedding  # 768-dimensional vector from your embedding model
    )],
    shard_key_selector="canada"
)
```

At query time, filter by `group_id` so each tenant only sees their own points, and pass the shard key to search only that tenant's shard:

```python
client.query_points(
    collection_name="tenant_data",
    query=query_embedding,
    query_filter=models.Filter(
        must=[models.FieldCondition(key="group_id", match=models.MatchValue(value="tenant_1"))]
    ),
    shard_key_selector="canada",
)
```

Each tenant’s data remains isolated while still benefiting from the shared infrastructure. Optimizing for data privacy, compliance with local regulations, and scalability, without the need to create excessive collections or maintain separate clusters for each tenant.

If you want to learn more about working with a multitenant setup in Qdrant, you can check out our [Multitenancy and Custom Sharding dedicated guide.](https://qdrant.tech/documentation/deploy-and-scale/multitenant-search/)

## Data Security and Access Control

A common security risk in vector databases is the possibility of **embedding inversion attacks**, where attackers could reconstruct the original data from embeddings. There are many layers of protection you can use to secure your instance that are very important before getting your vector database into production.

> Self-hosted open source deployments are not secure by default and are not production-ready. Qdrant Cloud deployments are always secure and production-ready.

For quick security in simpler use cases of your self-hosted instances, you can use the **API key authentication**. To enable it, set up the API key in the configuration or environment variable.

```yaml
service:
  api_key: your_secret_api_key_here
  enable_tls: true  # Make sure to enable TLS to protect the API key from being exposed
```

Once this is set up, remember to include the API key in all your requests:

```python
from qdrant_client import QdrantClient

client = QdrantClient(
    url="https://localhost:6333",
    api_key="your_secret_api_key_here"
)
```

In more advanced setups, Qdrant uses **JWT (JSON Web Tokens)** to enforce **Role-Based Access Control (RBAC)**.

RBAC defines roles and assigns permissions, while JWT securely encodes these roles into tokens. Each request is validated against the user's JWT, ensuring they can only access or modify data based on their assigned permissions. 

You can easily set up your access tokens and secure access to sensitive data through the **Qdrant Web UI:**

![Qdrant Web UI for generating a new access token](/articles_data/what-is-a-vector-database/jwt-ui.png)

By default, self-hosted Qdrant instances are **unsecure**, so it's important to configure security measures before moving to production. To learn more about how to configure security for your Qdrant instance and other advanced options, please check out the [official Qdrant documentation on security.](https://qdrant.tech/documentation/security/)

## Frequently Asked Questions

### What is an example of a vector database?

Milvus and Pinecone are examples of dedicated vector databases. [Qdrant](/qdrant-vector-database/) is a vector search engine you can use to store embeddings, search for similar items, and filter by metadata.

### How is a vector database different from a vector index?

A vector index helps search find nearby vectors quickly. A vector database manages the records around the index. It stores vectors and metadata, handles updates, and processes queries and filters.

### Can Postgres work as a vector database?

Yes. The pgvector extension adds vector storage, similarity search, and indexing to Postgres. You can query embeddings alongside your existing tables and use SQL joins and filters.

### What does a vector database do in RAG?

It retrieves source passages related to the user's question. The application passes those passages to the language model as context for its answer.

### Does a vector database create embeddings?

An embedding model creates the vectors. Your application can run the model before sending data to the database, or use an inference feature that runs the model for you.

## Time to Experiment

As we've seen in this article, a vector database is definitely not **just** a database as we traditionally know it. It opens up a world of possibilities, from advanced similarity search to hybrid search that allows content retrieval with both context and precision.

But there’s no better way to learn than by doing. Try building a [semantic search engine](https://qdrant.tech/documentation/tutorials/search-beginners/) or experiment deploying a [hybrid search service](https://qdrant.tech/documentation/tutorials/hybrid-search-fastembed/) from zero. You'll realize there are endless ways you can take advantage of vectors.

Phew! I hope you found some of the concepts here useful. If you have any questions feel free to send them in our [Discord Community](https://discord.com/invite/qdrant) where our team will be more than happy to help you out! 

> Remember, don't get lost in vector space!
