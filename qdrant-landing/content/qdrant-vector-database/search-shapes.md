---
# One row, so its tag is the kicker and its title the section's heading.
section: feature-rows
weight: 20
rows:
  - tag: Search Workloads
    title: Search Comes in Every Shape and Size
    text: "Users and agents ask their data different kinds of questions. Each kind needs its own retrieval. Qdrant is vector-first because vectors cover every kind: sparse vectors for keywords, dense vectors for meaning, and multimodal vectors for images and text."
    link: { label: Read the Vector Database Article, href: /articles/what-is-a-vector-database/ }
    # The kit's ShapeHero with the page's workloads (searchShapeUseCases): illustrative, not measured.
    visual:
      name: shape-radial
      def:
        axes: [Accuracy, Latency, Throughput, Cost, Footprint, Freshness]
        presets:
          - name: RAG & Assistants
            values: [1, 0.75, 0.35, 0.35, 0.35, 0.75]
            config: ['"prefetch": [{ "using": "bm25", … }, { "using": "text", … }]', '"query": [[0.1, 0.2, …], [0.2, 0.1, …]],', '"using": "colbert"']
          - name: Product Search
            values: [0.75, 1, 1, 0.75, 0.35, 0.75]
            config: ['"prefetch": [{ "using": "bm25", … }, { "using": "text", … }]', '"query": { "rrf": {} },', '"filter": { "must": { "key": "brand", "match": … } }']
          - name: Recommendations
            values: [0.75, 0.75, 1, 0.75, 0.75, 1]
            config: ['"query": { "recommend": {', '"positive": [100, 231], "negative": [718] } },', '"filter": { "must": { "key": "city", "match": … } }']
          - name: Agent Memory
            values: [0.75, 1, 0.75, 0.35, 0.35, 1]
            config: ['"query": { "formula": { "sum": ["$score", { "exp_decay": {', '"x": { "datetime_key": "update_time" }, … } }] } },', '"filter": { "must": { "key": "user_id", "match": … } }']
          - name: Multimodal Similarity
            values: [1, 0.75, 0.75, 0.75, 1, 0.35]
            config: ['"query": { "text": "red leather boots",', '"model": "qdrant/clip-vit-b-32-text" },', '"using": "image"']
          - name: Large-scale Archive
            values: [0.75, 0.35, 1, 1, 1, 0.35]
            config: ['"prefetch": { "using": "mrl_byte", "limit": 1000, … },', '"query": [0.01, 0.299, 0.45, …],', '"using": "full"']
---
