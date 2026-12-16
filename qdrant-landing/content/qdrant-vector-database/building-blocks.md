---
# The search features on the HNSW graph: one stage beside the tabs that zooms in from one feature to the next
# (the search stage from its second frame on).
section: feature-tabs
weight: 50
layout: top
autoplay: 14000
header:
  title: Search Composed for Each Query
  description: Mix these features in the Query API from one query to the next, so an agent can recompose its search at every step.
  layout: split-top
stage: { name: diagram, diagram: search-stage, width: 760, aspect: "2 / 1", phoneAspect: "2 / 3", active: 1, follow: true }
items:
  - id: hybrid-search
    tag: Exact Words and Meaning
    title: Hybrid Search Adds Meaning to Keyword Search
    text: Keyword search matches exact words, such as a product code. Dense vector search matches meaning. Hybrid search runs both in the same request, with sparse vectors or BM25, a keyword-ranking formula, for the keyword half. Qdrant then fuses the results into one ranking with Reciprocal Rank Fusion (RRF) or Distribution-Based Score Fusion (DBSF).
    link: { label: Read the Hybrid Search Guide, href: /documentation/search-tuning/hybrid-search/ }
  - id: filtering
    tag: Accurate Filtered Results
    title: Filtered Search That Reaches the Nearest Matches
    text: Post-filtering drops results after the search, so you can get fewer than you asked for. Pre-filtering scores every match, which takes time when many points match. Qdrant does neither. It filters during the graph walk and adds links between points that share a metadata value, so a filtered search still reaches its nearest matches.
    link: { label: Learn More About Filtering, href: /documentation/search/filtering/ }
  - id: score-boosting
    tag: Boosted Results
    title: Score Boosting Writes Business Rules Into the Score
    text: Boosting adds business rules to each result's score. Write a formula that raises payload matches, reads stored scores such as ratings, and decays the score by recency or geo distance, on an exponential, linear, or Gaussian curve.
    link: { label: Learn More About Score Boosting, href: /documentation/search/search-relevance/ }
  - id: mmr
    tag: Varied Top Results
    title: MMR Adds Variety to the Top Results
    text: Maximum Marginal Relevance (MMR) trades some relevance for variety, so the top results show more than one kind of match. It helps a shopper see more than one style of dress, and gives an agent context from several sources.
    link: { label: Learn More About MMR, href: /documentation/search/search-relevance/ }
  - id: multivectors
    tag: Part-by-Part Matching
    title: Multivectors Score Documents on Their Best-Matching Parts
    text: Store several same-shaped vectors per point, such as the token vectors that ColBERT, a late-interaction model, outputs for one text. Qdrant then scores each document on the parts that match the query best.
    link: { label: Learn More About Multivectors, href: "/documentation/manage-data/vectors/#multivectors" }
---
