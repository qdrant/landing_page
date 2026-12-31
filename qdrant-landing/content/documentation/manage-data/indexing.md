---
title: Indexing
short_description: "Combine HNSW vector indexes with payload indexes in Qdrant for fast filtered search across structured fields."
description: "Configure HNSW vector indexes and payload indexes in Qdrant to accelerate similarity search with filters on structured fields and high-cardinality metadata."
weight: 30
cta: "Run indexed search on your own vectors in the Cloud."
aliases:
  - ../indexing
  - /documentation/concepts/indexing/
---

# Indexing

A key feature of Qdrant is the effective combination of vector and traditional indexes. It is essential to have this because for vector search to work effectively with filters, having a vector index only is not enough. In simpler terms, a vector index speeds up vector search, and payload indexes speed up filtering.

The indexes in the segments exist independently, but the parameters of the indexes themselves are configured for the whole collection.

Not all segments automatically have indexes.
Their necessity is determined by the [optimizer](/documentation/ops-optimization/optimizer/) settings and depends, as a rule, on the number of stored points.

## Payload Index

Payload index in Qdrant is similar to the index in conventional document-oriented databases.
This index is built for a specific field and type, and is used for quick point requests by the corresponding filtering condition. The index is also used to accurately estimate the filter cardinality, which helps the [query planning](/documentation/search/search/#query-planning) choose a search strategy.

Creating an index requires additional computational resources and memory, so choosing fields to be indexed is essential. Qdrant does not make this choice but grants it to the user.

The following field types support payload indexing:

* `keyword` - for [keyword](/documentation/manage-data/payload/#keyword) payload, affects [Match](/documentation/search/filtering/#match) and [Substring Match](/documentation/search/filtering/#substring-match) filtering conditions. Can optionally enable [prefix matching](#prefix-matching-in-keyword-indices).
* `integer` - for [integer](/documentation/manage-data/payload/#integer) payload, affects [Match](/documentation/search/filtering/#match) and [Range](/documentation/search/filtering/#range) filtering conditions.
* `float` - for [float](/documentation/manage-data/payload/#float) payload, affects [Range](/documentation/search/filtering/#range) filtering conditions.
* `bool` - for [bool](/documentation/manage-data/payload/#bool) payload, affects [Match](/documentation/search/filtering/#match) filtering conditions (available as of v1.4.0).
* `geo` - for [geo](/documentation/manage-data/payload/#geo) payload, affects [Geo Bounding Box](/documentation/search/geo-search/#bounding-box), [Geo Radius](/documentation/search/geo-search/#radius), and [Geo Polygon](/documentation/search/geo-search/#polygon) filtering conditions.
* `datetime` - for [datetime](/documentation/manage-data/payload/#datetime) payload, affects [Range](/documentation/search/filtering/#range) filtering conditions (available as of v1.8.0).
* `text` - a special kind of index, available for [keyword](/documentation/manage-data/payload/#keyword) / string payloads, affects [Full Text search](/documentation/search/filtering/#full-text-match) filtering conditions. Read more about [text index configuration](#full-text-index)
* `uuid` - a special type of index, similar to `keyword`, but optimized for [UUID values](/documentation/manage-data/payload/#uuid).
Affects [Match](/documentation/search/filtering/#match) filtering conditions. (available as of v1.11.0)

Payload indexes occupy additional memory and disk space, so it is recommended to only apply payload indexes for those fields that are used in filtering conditions.
If you need to filter by many fields and the memory limits do not allow for indexing all of them, it is recommended to choose the field that limits the search result the most.
As a rule, the more different values a payload value has, the more efficiently the index will be used.

You can use dot notation to specify a nested field for indexing. Similar to specifying [nested filters](/documentation/search/filtering/#nested-key).

When the payload keys themselves are open-ended, indexing each key separately does not scale. Reshape the keys into values under a fixed field and index it at collection setup. See [Indexing Payloads of Random Shape](/documentation/tutorials-search-engineering/index-dynamic-payloads/) for the modeling pattern.

### Create a Payload Index

On dedicated clusters, to create a payload index for a field:

{{< code-snippet path="/documentation/headless/snippets/create-payload-index/simple-keyword/" >}}

**Payload indexes should be created before ingesting data.** [Qdrant's filterable HNSW index](#filterable-hnsw-index) only benefits from additional filter-aware edges when it is generated after the payload indexes have been created. If you create a payload index after data has already been ingested, you need to [rebuild the HNSW index](#rebuild-the-hnsw-index) to take advantage of the new payload indexes.

On Serverless, create payload indexes when creating a collection:

TODO: add a code snippet for creating payload indexes at collection creation on Serverless.

### Block Queries That Filter on Unindexed Fields

Queries that filter on unindexed fields are not only slower; they can also unnecessarily consume cluster resources, negatively impacting the latency of other search queries. To prevent that, Qdrant provides an option to block queries that filter on unindexed fields. This gives you:

- Fail-fast behavior: Queries that would degrade performance are rejected at the API boundary, surfacing misconfigured indexes as errors rather than latency spikes.
- Performance guarantees: Every query that succeeds is backed by an index, preventing accidental filters on unindexed fields from reaching production.
- Operational visibility: Without strict mode, a missing index might go unnoticed for a long time because queries still return results, albeit slowly.


To block queries that filter on unindexed fields, enable [strict mode](/documentation/ops-configuration/administration/#strict-mode) and set `unindexed_filtering_retrieve` to `false`. Qdrant will then return an error if a search query attempts to filter on an unindexed field. On Qdrant Cloud, these settings are applied to all collections by default.

For more information, refer to [Disable Retrieving via Non Indexed Payload](/documentation/ops-configuration/administration/#disable-retrieving-via-non-indexed-payload).

### Parameterized Index

Beyond selecting the field type, you can set parameters on a payload index to fine-tune how it is stored and which filtering conditions it can serve. The available parameters depend on the field type, and are described in the subsections below.

#### Using `lookup` and `range` in Integer Indices {version="1.8.0"}

The parameterized variant of the `integer` index allows you to fine-tune indexing and search performance.

Parameterized `integer` indexes use the following flags:

- `lookup`: enables support for direct lookup using
 [Match](/documentation/search/filtering/#match) filters.
- `range`: enables support for
 [Range](/documentation/search/filtering/#range) filters.

The `integer` index assumes both `lookup` and `range` are `true` by default.
To configure a parameterized index, set only one of these filters to `true`:

| `lookup` | `range` | Result                      |
|----------|---------|-----------------------------|
| `true` | `true` | Default behavior for integer indices       |
| `true` | `false` | Parameterized integer index |
| `false` | `true` | Parameterized integer index |
| `false` | `false` | No integer index            |

Setting `lookup` or `range` to `false` may help to tune and reduce memory usage
in large collections. We encourage you to try out if setting either to `false`
improves memory usage. If you don't see an improvement or if you're not sure
what kind of payload filters you're using, use the regular `integer` index.

Note: If you set `"range": false` and still use a range filter, it may lead to
significant performance issues. The same is true for the lookup parameter and
its respective filters.

For example, the following code sets up a parameterized integer index which
supports only range filters:

{{< code-snippet path="/documentation/headless/snippets/create-payload-index/integer-with-params/" >}}

#### Prefix Matching in Keyword Indices {version="1.19.0"}

By default, a `keyword` index only supports exact matching. Set the `prefix` flag to `true` to additionally enable prefix matching, so that you can filter for keyword values that start with a given string using the [Prefix Match](/documentation/search/filtering/#prefix-match) condition. The `prefix` flag also speeds up [Substring Match](/documentation/search/filtering/#substring-match) conditions.

This is useful for prefix filtering over identifier-like values such as URLs, paths, or SKUs, and for building filter-value autocompletion (for example, combining a facet request with a prefix filter on the same field). A `text` index is not a good fit for these cases: tokenization breaks identifiers apart, and a `text` schema loses exact keyword matching.

<aside role="note">
    This is unrelated to the full-text <code>prefix</code> <a href="#tokenizers">tokenizer</a>. The tokenizer builds prefixes of the individual words of a <code>text</code> index, while this flag enables prefix matching over whole <code>keyword</code> values.
</aside>

To enable prefix matching, set the `prefix` flag to `true` when creating a keyword index:

{{< code-snippet path="/documentation/headless/snippets/create-payload-index/keyword-with-prefix/" >}}

Enabling `prefix` builds a dedicated index structure, so prefix filters on the field are served by the index and are as fast as other indexed filters. Matching is byte-wise (hence, for valid UTF-8, character-wise) and case-sensitive, consistent with exact keyword matching.

The `prefix` flag can be enabled on a new index. Enabling it on an existing keyword index triggers a full rebuild of the index, because the schema is incompatible with the previous one.

When [strict mode](/documentation/ops-configuration/administration/#strict-mode) is enabled with `unindexed_filtering_retrieve` or `unindexed_filtering_update` set to `false`, a prefix condition on a field that does not have a prefix-enabled keyword index is rejected.

#### On-Disk Payload Index {products="clusters[1.11.0],!serverless"}

Payload indexes are always persisted to disk. By default, they are also loaded into the `pinned` [memory tier](/documentation/ops-configuration/memory-tiers/). This keeps the index on the heap, so payload values can be accessed during search without extra disk I/O.

There are, however, cases when payload indexes are too large or rarely used. In those cases, you can move a payload index to the `cached` or `cold` tier.

<aside role="alert">
A payload index in the <code>cached</code> or <code>cold</code> tier might affect request latency, as it may require additional disk I/O operations.
</aside>

To configure a payload index's memory tier, use the `memory` parameter:

{{< code-snippet path="/documentation/headless/snippets/create-payload-index/keyword-on-disk/" >}}

#### Tenant Index {products="clusters[1.11.0],!serverless"}

Many vector search use-cases require multitenancy. In a multi-tenant scenario the collection is expected to contain multiple subsets of data, where each subset belongs to a different tenant.

Qdrant supports efficient multi-tenant search by enabling [special configuration](/documentation/manage-data/multitenancy/) vector index, which disables global search and only builds sub-indexes for each tenant.

<aside role="note">
  In Qdrant, tenants are not necessarily non-overlapping. It is possible to have subsets of data that belong to multiple tenants.
</aside>

However, knowing that the collection contains multiple tenants unlocks more opportunities for optimization.
To optimize storage in Qdrant further, you can enable tenant indexing for payload fields.

This option will tell Qdrant which fields are used for tenant identification and will allow Qdrant to structure storage for faster search of tenant-specific data.
One example of such optimization is localizing tenant-specific data closer on disk, which will reduce the number of disk reads during search.

To enable tenant index for a field, you can use the following index parameters:

{{< code-snippet path="/documentation/headless/snippets/create-payload-index/keyword-is-tenant/" >}}

Tenant optimization is supported for the following datatypes:

* `keyword`
* `uuid`

#### Principal Index {products="clusters[1.11.0],!serverless"}

Similar to the tenant index, the principal index is used to optimize storage for faster search, assuming that the search request is primarily filtered by the principal field.

A good example of a use case for the principal index is time-related data, where each point is associated with a timestamp. In this case, the principal index can be used to optimize storage for faster search with time-based filters.

{{< code-snippet path="/documentation/headless/snippets/create-payload-index/integer-is-principal/" >}}

Principal optimization is supported for following types:

* `integer`
* `float`
* `datetime`

#### Per-Element Index for Arrays of Objects {version="1.20.0"}

Payloads often contain arrays of objects. For example, an e-commerce platform might store each product with several offers, each with its own shop and price. A [nested object filter](/documentation/search/filtering/#nested-object-filter) finds points where a single element matches all conditions, such as an offer from a specific shop below a certain price.

Regular payload indexes can't answer these filters on their own. An index on `offers[].shop` maps each shop to the points that have it in any of their offers, and an index on `offers[].price` does the same for prices. Because neither index records which offer a value belongs to, together they can only narrow down the candidates. Qdrant then has to read the payload of each remaining candidate to check the conditions per offer, which is slow when many candidates remain.

Per-element indexes solve this by indexing each array element separately, so they record which offer each value belongs to. When every condition in a nested filter uses a field with a per-element index on the same array, Qdrant answers the filter from the indexes alone, without reading any payloads. See [Nested Object Filter](/documentation/search/filtering/#nested-object-filter) for the conditions that can be answered from per-element indexes.

To create a per-element index, set the `nested` parameter to the key of the array. The parameter uses the same key as the nested filter, and `offers` and `offers[]` are both accepted. Every index type supports it:

{{< code-snippet path="/documentation/headless/snippets/create-payload-index/per-element-nested/" >}}

Per-element indexes have the following constraints:

* The field must be inside the elements of the array, such as `offers[].price` for the array `offers`.
* Only one array level is supported. `nested` can't point to an array inside another array, such as `a[].b[]`.
* A per-element index can't also be a [tenant index](#tenant-index) or a [principal index](#principal-index).
* Changing `nested` on an existing index rebuilds the index.

##### Differences from Regular Indexes

Outside nested filters, a per-element index answers most queries like a regular index of the field. Two kinds of conditions behave differently, because a per-element index evaluates them per element, for every query on the field.

An [`is_empty`](/documentation/search/filtering/#is-empty) condition matches a point if any of its elements lacks the field, and never matches a point without elements. With a regular index, it matches a point only if none of its elements has the field.

A per-element [full-text index](#full-text-index) treats each element as a separate document. This is useful when elements are independent texts, such as reviews or passages of a long document.

A full-text condition matches a point only if a single element matches it. For example, `match: { text: "red shoes" }` doesn't match a point with "red" in one element and "shoes" in another.

With BM25 scoring enabled, each element is scored separately, and a point gets the score of its best-matching element. Corpus statistics count each element as a separate document, so the average document length is the average length of an element.

## Full-Text Index

A full-text index makes the words in string payload fields searchable. You can use it to:

- [Filter](/documentation/search/text-search/text-filtering/#full-text-filtering) points on the words and phrases their text contains. See [Full Text Match](/documentation/search/filtering/#full-text-match) for examples.
- [Rank](#bm25-scoring) points by the relevance of their text to a query, using BM25.

The index configuration controls how text is processed: how it's tokenized (split into searchable _tokens_), whether matching is case-insensitive, and whether stemming or stopwords are applied.

As of v1.20.1, Qdrant truncates tokens to 1024 characters at both indexing and query time. A lower `max_token_len` still drops longer tokens.
Existing tokens exceeding 1024 characters stop matching until their segments are re-indexed.

To create a full-text index for a field, create a payload index of type `text`. For example:

{{< code-snippet path="/documentation/headless/snippets/create-payload-index/simple-full-text/" >}}

Every full-text index supports filtering on words. Filtering on phrases requires [phrase matching](#phrase-matching), and ranking with BM25 requires [BM25 scoring](#bm25-scoring). The two are independent, so you can enable either or both.

### BM25 Scoring {version="1.20.0"}

With scoring enabled, a full-text index can rank points by how relevant their text is to a query, using the [BM25](/documentation/search/text-search/full-text-search/#bm25) ranking function. To enable scoring, set the `scoring` type to `bm25` when you create the index:

{{< code-snippet path="/documentation/headless/snippets/create-payload-index/scoring-full-text/" >}}

With the REST API and some clients, you can set `scoring` to `true` as a shorthand for the `bm25` scoring type:

{{< code-snippet path="/documentation/headless/snippets/create-payload-index/scoring-full-text-shorthand/" >}}

The index's text processing settings, such as the [tokenizer](#tokenizers), [lowercasing](#lowercasing), [stemming](#stemmer), and [stopwords](#stopwords), apply to both the indexed text and the text of BM25 queries on the field. The BM25 parameters `k` and `b` are set per query, not on the index.

When scoring is enabled, the index records the length of each document and how often each term appears in it, so Qdrant computes BM25 statistics, such as the average document length, from your data. As a result, a full-text index with scoring uses more memory and disk space than one without.

To enable scoring on an existing full-text index, create the index again with `scoring` set. To disable it, create the index again without `scoring`. Qdrant then rebuilds the index from the stored payload, so you don't need to upload your data again. On large collections, rebuilding the index can take a while.

### Tokenizers

Tokenizers are algorithms used to split text into smaller units called tokens, which are then indexed and searched in a full-text index.
In the context of Qdrant, tokenizers determine how string payloads are broken down for efficient filtering.
The choice of tokenizer affects how queries match the indexed text, supporting different languages, word boundaries, and search behaviours such as prefix or phrase matching.

#### Word

The `word` tokenizer is the default. It splits the string into words, separated by spaces, punctuation marks, and special characters.

#### Whitespace

The `whitespace` tokenizer splits the string on whitespace, such as spaces, tabs, and newlines. Punctuation and special characters stay part of the tokens. For example, `hello, world!` is tokenized as `hello,` and `world!`.

#### Prefix

The `prefix` tokenizer splits the string into words, separated by spaces, punctuation marks, and special characters, and then creates a prefix index for each word. For example, `hello` is indexed as `h`, `he`, `hel`, `hell`, and `hello`.

#### Multilingual

The `multilingual` tokenizer is based on multiple packages like [charabia](https://github.com/meilisearch/charabia) and [vaporetto](https://github.com/daac-tools/vaporetto) to deliver fast and accurate tokenization for a large variety of languages. It allows proper tokenization for multiple languages, including those with non-Latin alphabets and non-space delimiters.

See the [charabia documentation](https://github.com/meilisearch/charabia) for a full list of supported languages and normalization options. For the Japanese language, Qdrant relies on the `vaporetto` project, which has much less overhead compared to `charabia`, while maintaining comparable performance.

#### Code {version="1.20.0"}

The `code` tokenizer is designed for source code. It splits identifiers into their parts, so a name matches regardless of its naming convention. For example, filtering on `getUserName`, `get_user_name`, or `user name` finds text that contains any of these spellings.

The `code` tokenizer splits text as follows:

* First, the text is split into identifiers on any character that isn't a letter, digit, or underscore. For example, `config.max_size` becomes `config` and `max_size`.
* Identifiers are then split on underscores and case changes, including acronyms. For example, `get_user_name` and `getUserName` both become `get`, `user`, and `name`, and `XMLHttpRequest` becomes `xml`, `http`, and `request`.
* Digits stay with their letters, so `utf8`, `k8s`, and `sha256` are not split. A word that starts with a digit is a number and is not split. Its underscores are removed, so `1_000_000` becomes `1000000`.

When indexing text, the tokenizer also adds each camelCase word as a single token. For example, `HashMap::new` is indexed as `hash`, `map`, `new`, and `hashmap`. This lets a lowercase query like `hashmap` or `getusername` find `HashMap` or `getUserName`. Only camelCase words are joined, because snake_case words like `get_user_name` are usually typed with their underscores. Joined tokens are not added when [lowercasing](#lowercasing) is disabled.

With [phrase matching](#phrase-matching), a joined token only matches a phrase that consists of that token alone. For example, the phrase `hashmap new` doesn't match `HashMap::new`, but `hash map new` does.

##### Try the Code Tokenizer

Enter a query to see which code snippets a text or phrase match finds with the `code` tokenizer. You can also edit the snippets.

{{< island
    path="content/documentation/headless/text-filtering/code-tokenizer"
    width="90%" ratio="7 / 6"
    title="The `code` tokenizer with lowercasing on and no other text processing."
>}}
![The text query "get user name" is tokenized as get, user, and name. It matches 3 of 7 snippets: getUserName(id), get_user_name(id), and GET_USER_NAME, which all have the tokens get, user, and name. getUserName(id) also has the joined token getusername. The other snippets don't match: xhr = new XMLHttpRequest(), let map = HashMap::new();, MAX_BUFFER_SIZE = 1_000_000, and sha256(utf8Bytes).](/docs/code-tokenizer.svg)
{{< /island >}}

### Lowercasing

By default, full-text filtering in Qdrant is case-insensitive. For example, you can filter for the lowercase term `tv` and find text fields containing the uppercase word `TV`. Case-insensitivity is achieved by converting both the words in the index and the query terms to lowercase.

Lowercasing is enabled by default. To use case-sensitive full-text search, configure a full-text index with `lowercase` set to `false`.

{{< code-snippet path="/documentation/headless/snippets/create-payload-index/lowercase-full-text/" >}}

### ASCII Folding {version="1.16.0"}

When enabled, ASCII folding converts Unicode characters into their corresponding ASCII equivalents, for example, by removing diacritics. For instance, the character `ã` is changed into `a`, `ç` becomes `c`, and `é` is converted to `e`.

Because ASCII folding is applied to both the words in the index and the query terms, it increases recall. For example, users can filter for `cafe` and also find text fields containing the word `café`.

ASCII folding is not enabled by default. To enable it, configure a full-text index with `ascii_folding` set to `true`.

{{< code-snippet path="/documentation/headless/snippets/create-payload-index/asciifolding-full-text/" >}}

### Stemmer

A **stemmer** is an algorithm used in text processing to reduce words to their root or base form, known as the "stem." For example, the words "running", "runner and "runs" can all be reduced to the stem "run." 
When configuring a full-text index in Qdrant, you can specify a stemmer to be used for a particular language. This enables the index to recognize and match different inflections or derivations of a word.

Qdrant provides an implementation of [Snowball stemmer](https://snowballstem.org/), a widely used and performant variant for some of the most popular languages.
For the list of supported languages, please visit the [rust-stemmers repository](https://github.com/qdrant/rust-stemmers).

For full-text indices, stemming is not enabled by default. To enable it, configure the `snowball` stemmer with the desired language:

{{< code-snippet path="/documentation/headless/snippets/create-payload-index/stemmer-full-text/" >}}

### Stopwords

Stopwords are common words (such as "the", "is", "at", "which", and "on") that are often filtered out during text processing because they carry little meaningful information for search and retrieval tasks.

In Qdrant, you can specify a list of stopwords to be ignored during full-text indexing and filtering. This helps simplify search queries and improves relevance.

You can configure stopwords based on predefined languages, as well as extend existing stopword lists with custom words.

For full-text indices, stopword removal is not enabled by default. To enable it, configure the `stopwords` parameter with the desired languages and any custom stopwords:

{{< code-snippet path="/documentation/headless/snippets/create-payload-index/stopwords-full-text/" >}}

### Phrase Matching

Phrase matching in Qdrant allows you to find documents or points where a specific sequence of words appears together, in the same order, within a text payload field.
This is useful when you want to match phrases rather than individual words scattered throughout the text. 
For example, filtering on `"machine learning"` will only return results where the words "machine" and "learning" appear together as a phrase, not just anywhere in the text.

For efficient phrase matching, Qdrant requires building an additional data structure, so it needs to be configured during the creation of the full-text index:

{{< code-snippet path="/documentation/headless/snippets/create-payload-index/phrase-full-text/" >}}

Use the [Phrase Match](/documentation/search/filtering/#phrase-match) condition to filter on phrases.

## Vector Index {products="!serverless"}

A vector index is a data structure built on vectors through a specific mathematical model.
Through the vector index, we can efficiently query several vectors similar to the target vector.

Qdrant currently only uses HNSW as a dense vector index.

[HNSW](https://arxiv.org/abs/1603.09320) (Hierarchical Navigable Small World Graph) is a graph-based indexing algorithm. It builds a multi-layer navigation structure for an image according to certain rules. In this structure, the upper layers are more sparse and the distances between nodes are farther. The lower layers are denser and the distances between nodes are closer. The search starts from the uppermost layer, finds the node closest to the target in this layer, and then enters the next layer to begin another search. After multiple iterations, it can quickly approach the target position.

In order to improve performance, HNSW limits the maximum degree of nodes on each layer of the graph to `m`. In addition, you can use `ef_construct` (when building an index) or `ef` (when searching targets) to specify a search range.

The corresponding parameters could be configured in the configuration file:

```yaml
storage:
  # Default parameters of HNSW Index. Could be overridden for each collection or named vector individually
  hnsw_index:
    # Number of edges per node in the index graph.
    # Larger the value - more accurate the search, more space required.
    m: 16
    # Number of neighbours to consider during the index building.
    # Larger the value - more accurate the search, more time required to build index.
    # If unset, derived from `indexing_effort`: 64 for `low`, 100 for `medium` (the default),
    # 200 for `high`, 400 for `xhigh`.
    # Setting it here makes it explicit for every new collection, so that `indexing_effort` no longer changes it.
    # ef_construct: 100
    # Minimal size threshold (in KiloBytes) below which full-scan is preferred over HNSW search.
    # This measures the total size of vectors being queried against.
    # When the maximum estimated amount of points that a condition satisfies is smaller than
    # `full_scan_threshold_kb`, the query planner will use full-scan search instead of HNSW index
    # traversal for better performance.
    # Note: 1Kb = 1 vector of size 256
    full_scan_threshold: 10000

```

And so in the process of creating a [collection](/documentation/manage-data/collections/). The `ef` parameter is configured during [the search](/documentation/search/search/) and by default is equal to `ef_construct`.

HNSW is chosen for several reasons.
First, HNSW is well-compatible with the modification that allows Qdrant to use filters during a search.
Second, it is one of the most accurate and fastest algorithms, according to [public benchmarks](https://github.com/erikbern/ann-benchmarks).

*Available as of v1.1.1*

The HNSW parameters can also be configured on a collection and named vector
level by setting [`hnsw_config`](/documentation/manage-data/indexing/#vector-index) to fine-tune search
performance. As of 1.21.0, Qdrant rejects create and update collection requests that set `m` or `payload_m` above 2048, or `ef_construct` above 10,000, with a 400 validation error. The limits apply to the collection-level `hnsw_config` and to the `hnsw_config` of each named vector. Existing collections with higher values keep working.

### Indexing Effort {version="1.21.0"}

The `indexing_effort` parameter of the HNSW configuration sets how much work Qdrant spends building the graph: `low`, `medium` (default), `high`, or `xhigh`. A higher effort makes search more accurate and index building slower. It sets the default `ef_construct` to 64, 100, 200, or 400 respectively. An `ef_construct` you set explicitly always takes precedence. This applies when Qdrant builds the graph with HNSW insertion. With [PiPNN](#indexing-algorithm-and-pipnn), `indexing_effort` selects matching PiPNN parameters.

{{< code-snippet path="/documentation/headless/snippets/update-collection/set-indexing-effort/" >}}

Changing `indexing_effort` triggers an HNSW rebuild, unless the resulting configuration is the same as the current one.

### Indexing Algorithm and PiPNN {version="1.21.0"}

The `indexing_algorithm` parameter of the HNSW configuration selects how Qdrant builds the main graph of a segment: `auto` (default) or `hnsw`.

The alternative to HNSW insertion is PiPNN (Pick-in-Partitions Nearest Neighbors), a graph construction method that builds the links of the graph without searching it. HNSW insertion searches the partly built graph for every point it inserts. PiPNN instead splits the points into small overlapping groups, finds the nearest neighbors of each point inside its groups, and prunes the candidate links to the degree limit. Refer to the [PiPNN paper](https://arxiv.org/abs/2602.21247) for details.

With `auto`, Qdrant builds the graph with PiPNN where it applies, and with HNSW insertion everywhere else. PiPNN applies to segments of 30,000 or more points that are built from scratch, for vectors that support it. For large segments, PiPNN builds the graph faster than HNSW insertion with comparable search quality, which is why `auto` uses it by default. Healing an existing graph always uses HNSW insertion. Set `indexing_algorithm` to `hnsw` to always build with HNSW insertion, on a collection or on a named vector.

PiPNN ignores `ef_construct` and follows `indexing_effort` and `m`. Operators can turn PiPNN off for a whole node with the `pipnn_graph_building` feature flag, in which case both algorithms build with HNSW insertion.

Nothing is rebuilt when you upgrade. Existing collections move to PiPNN gradually, as their segments are rebuilt from scratch.

To keep building every graph with HNSW insertion, set `indexing_algorithm` to `hnsw`:

{{< code-snippet path="/documentation/headless/snippets/update-collection/set-indexing-algorithm/" >}}

Changing `indexing_algorithm` triggers an HNSW rebuild, unless the resulting configuration is the same as the current one.

### Filterable HNSW Index

Separately, a payload index and a vector index cannot completely address the challenges of filtered search.

In the case of high-selectivity (weak) filters, you can use the HNSW index as it is.
In the case of low-selectivity (strict) filters, you can use the payload index and do a complete rescore.
However, for cases in the middle, this approach does not work well.
On one hand, we cannot apply a full scan on too many vectors.
On the other hand, the HNSW graph starts to fall apart when using filters that are too strict.

![HNSW fail](/docs/precision_by_m.png)

<!-- ![hnsw graph](/docs/graph.gif) -->

Qdrant solves this problem by extending the HNSW graph with additional edges based on indexed payload values.
Extra edges allow you to efficiently search for nearby vectors using the HNSW index and apply filters as you search in the graph.
You can find more information on this approach in our [article](/articles/filterable-hnsw/).

<aside role="status">For the HNSW graph to be optimized for filtered search, it's highly recommended to create all payload indices immediately after collection creation, before ingesting data. Extra edges for the HNSW graph can only be generated after payload index creation.</aside>

### The ACORN Search Algorithm {version="1.16.0"}

In some cases, the additional edges built for Qdrant's filterable HNSW may not be sufficient.
These extra edges are added for each payload index separately, but not for every possible combination of payload indices.
As a result, a combination of two or more strict filters might still lead to disconnected graph components.
The same can happen when there are a large number of soft-deleted points in the graph.
In such cases, use the [ACORN Search Algorithm](/documentation/search/search/#acorn-search-algorithm).
When using ACORN, during graph traversal, it explores not just direct neighbors (first hop), but also neighbors of neighbors (second hop) when direct neighbors are filtered out. This improves search accuracy at the cost of performance.

### Disable the Creation of Extra Edges for Payload Fields {version="1.17.0"}

Not all payload indices may be intended for use with dense vector search. For example, when a collection contains both dense and sparse vectors, some payload fields may only be used to filter sparse vector searches. Since sparse vector search does not use the HNSW index, it is unnecessary to build extra edges in the HNSW graph for these fields. Creating extra edges adds indexing latency and increases the size of the HNSW graph, which consumes memory as well as disk space, so you may want to disable it for fields that do not require it. 

You can disable the creation of extra edges for an indexed payload field by setting `enable_hnsw` to `false` when configuring a payload index:

{{< code-snippet path="/documentation/headless/snippets/create-payload-index/disable-hnsw/" >}}

### Rebuild the HNSW Index

<aside role="alert">
Rebuilding the HNSW index is resource-intensive and can take a long time. Avoid it when possible.
</aside>

There may be cases when you need to rebuild the HNSW index, for example, when you create a new payload index and want to take advantage of filter-aware edges in the HNSW graph. To rebuild an HNSW index, make a small change to its HNSW configuration, for example by bumping `ef_construct` by `1`. This forces the [optimizer](/documentation/ops-optimization/optimizer/#config-mismatch-optimizer) to re-index all segments.

First, retrieve the current value of `ef_construct`. As of 1.21.0, `ef_construct` is unset by default, and Qdrant derives it from [`indexing_effort`](#indexing-effort): 64 for `low`, 100 for `medium` (the default), 200 for `high`, and 400 for `xhigh`. If `ef_construct` is unset, use the derived value. Setting `ef_construct` to the value it already resolves to doesn't trigger a rebuild:

{{< code-snippet path="/documentation/headless/snippets/update-collection/increment-ef-construct/" block="get-current-value" >}}

Next, update the collection with the value of `ef_construct` incremented by `1`:

{{< code-snippet path="/documentation/headless/snippets/update-collection/increment-ef-construct/" block="update-collection" >}}

Don’t immediately revert the value of `ef_construct` to its original value. Keep it set to the new value.

As of 1.21.0, Qdrant builds large segments with [PiPNN](#indexing-algorithm-and-pipnn) by default, which ignores `ef_construct`, so a changed `ef_construct` no longer changes the rebuilt graph of a large segment. The change still triggers the rebuild.

## Sparse Vector Index {version="1.7.0"}

Sparse vectors in Qdrant are indexed with a special data structure, which is optimized for vectors that have a high proportion of zeroes. In some ways, this indexing method is similar to the inverted index, which is used in text search engines.

- A sparse vector index in Qdrant is exact, meaning it does not use any approximation algorithms.
- All sparse vectors added to the collection are immediately indexed in the mutable version of a sparse index.

Unlike a dense vector index, a sparse vector index does not require a predefined vector size. It automatically adjusts to the size of the vectors added to the collection.

**Note:** A sparse vector index only supports dot-product similarity searches. It does not support other distance metrics.

### Configure the Sparse Vector Index {products="!serverless"}

With Qdrant, you can benefit from a more compact and efficient immutable sparse index, which is constructed during the same optimization process as the dense vector index.

This approach is particularly useful for collections storing both dense and sparse vectors.

To configure a sparse vector index, create a collection with the following parameters:

{{< code-snippet path="/documentation/headless/snippets/create-collection/sparse-vector-index/" >}}

The sparse vector index is persisted on disk and loaded into heap memory by default for faster access. You can configure a memory tier to trade off between search speed and memory usage, for example, move a rarely-queried sparse index to the `cold` tier to save memory. The following [memory tiers](/documentation/ops-configuration/memory-tiers/) are available:

- `pinned` - the index is loaded into memory for faster search. This is the default.
- `cached` - the index is pre-loaded into the disk cache on startup, though it may be evicted under memory pressure.
- `cold` - the index is stored on disk, which saves memory at the cost of search performance.

The following configuration creates a sparse vector index in the `cold` memory tier:

{{< code-snippet path="/documentation/headless/snippets/create-collection/sparse-vector-index-on-disk/" >}}

### IDF Modifier {version="1.10.0"}

For many search algorithms, it is important to consider how often an item occurs in a collection.
Intuitively speaking, the less frequently an item appears in a collection, the more important it is in a search.

This is also known as the Inverse Document Frequency (IDF). It is used in text search engines to rank search results based on the rarity of a word in a collection.

IDF depends on the currently stored documents and therefore can't be pre-computed in the sparse vectors in streaming inference mode.
In order to support IDF in the sparse vector index, Qdrant provides an option to modify the sparse vector query with the IDF statistics automatically.

The only requirement is to enable the IDF modifier in the collection configuration:

{{< code-snippet path="/documentation/headless/snippets/create-collection/sparse-vector-idf/" >}}

IDF statistics are calculated per shard using the following formula:

$$
\text{IDF}(q_i) = \ln \left(\frac{N - n(q_i) + 0.5}{n(q_i) + 0.5}+1\right)
$$

Where:

- `N` is the total number of documents in the shard.
- `n` is the number of documents containing non-zero values for the given vector element.

By default, `N` and `n` are computed across the entire shard. To scope these statistics to a subset of points instead (for example, per tenant when using multi-tenancy), use the `idf` search parameter. See [Per-Tenant Scoring Statistics](/documentation/manage-data/multitenancy/#per-tenant-scoring-statistics).
