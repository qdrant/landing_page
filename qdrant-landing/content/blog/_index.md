---
# The blog's index on the marketing-26 design. It follows the brand kit's web/pages/blog.tsx: the page opens on its
# posts under the kit's heading, with the search beside it, and no header band or newsletter (the footer has the
# sign-up). The posts are listed as the old blog listed them (sections/blog-grid.html), with their preview images.
#
# Its sections are the files in content/page-sections/blog/ (`sectionsFrom`, since this folder holds the posts), in
# the order of their weights (partials/marketing-26/lib/page-sections.html). Each one's `section` names its partial
# (partials/marketing-26/sections/<section>.html), and the rest of its front matter is that section's params.
#
# Every post shows as the kit's blog post (web/pages/blog-post.tsx): the article section, through the cascade. Its
# Markdown output is the old blog's (layouts/marketing-26/blog-post/single.markdown.md).

title: Qdrant Blog
type: marketing-26/blog
short_description: "News, releases, customer stories, and engineering posts from the Qdrant team on vector search, RAG, and AI agents."
description: A place to learn how to become an expert traveler through vector space. Subscribe and we will update you on features and news.
sectionsFrom: /page-sections/blog
aliases: # There is no need to add aliases for future new tags and categories!
  - /tags
  - /tags/case-study
  - /tags/dailymotion
  - /tags/recommender-system
  - /tags/binary-quantization
  - /tags/embeddings
  - /tags/openai
  - /tags/gsoc24
  - /tags/open-source
  - /tags/summer-of-code
  - /tags/vector-database
  - /tags/artificial-intelligence
  - /tags/machine-learning
  - /tags/vector-search
  - /tags/case_study
  - /tags/dust
  - /tags/announcement
  - /tags/funding
  - /tags/series-a
  - /tags/azure
  - /tags/cloud
  - /tags/data-science
  - /tags/information-retrieval
  - /tags/benchmarks
  - /tags/performance
  - /tags/qdrant
  - /tags/blog
  - /tags/large-language-models
  - /tags/podcast
  - /tags/retrieval-augmented-generation
  - /tags/search
  - /tags/vector-search-engine
  - /tags/vector-image-search
  - /tags/vector-space-talks
  - /tags/retriever-ranker-architecture
  - /tags/semantic-search
  - /tags/llm
  - /tags/entity-matching-solution
  - /tags/real-time-processing
  - /tags/vector-space-talk
  - /tags/fastembed
  - /tags/quantized-emdedding-models
  - /tags/llm-recommendation-system
  - /tags/integrations
  - /tags/unstructured
  - /tags/integration
  - /tags/n8n
  - /tags/news
  - /tags/webinar
  - /tags/cohere
  - /tags/embedding-model
  - /tags/database
  - /tags/vector-search-database
  - /tags/neural-networks
  - /tags/similarity-search
  - /tags/embedding
  - /tags/corporate-news
  - /tags/nvidia
  - /categories
  - /categories/news
  - /categories/vector-search
  - /categories/webinar
  - /categories/vector-space-talk
cascade:
  - target: { kind: page }
    type: marketing-26/blog-post
    params:
      sections: [{ section: article }]
---
