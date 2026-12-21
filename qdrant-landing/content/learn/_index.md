---
title: Qdrant Learn Portal
description: Grow your search engineering skills with practical Qdrant guides, working examples, structured courses, and research on retrieval and engine internals.
hideTOC: true
breadcrumb: false
partition: learn
feedback: false
build:
  render: always
cascade:
  - build:
      list: local
      publishResources: false
      render: never
content:
  - partial: documentation/banners/banner-a
    title: Grow as a Search Engineer
    description: Make better search decisions, adapt a working example, or understand how Qdrant works beneath the API.
    linkDescription: Choose the resource that answers your question today.
    cloudButton:
      text: Explore Practical Guides
      url: /documentation/guides/
    localButton:
      text: Start with Qdrant Essentials
      url: /course/essentials/
  - partial: documentation/sections/cards-section
    title: Choose How to Learn
    description: Each resource serves a different purpose. Start with the one that fits your task.
    cardsPartial: documentation/cards/docs-cards
    cardsPerRow: 2
    cards:
      - title: Guides
        description: Evaluate search quality, choose embedding models, and plan how your Qdrant application grows.
        link:
          url: /documentation/guides/
          text: Find Practical Guidance
        image:
          src: /img/dev-portal-learn/guides.png
          alt: ""
      - title: Tutorials & Examples
        description: Open working code and walkthroughs, then adapt the implementation to your data and application stack.
        link:
          url: /learn/examples/
          text: Browse Tutorials & Examples
        image:
          src: /img/dev-portal-learn/tutorials.png
          alt: ""
      - title: Courses
        description: Build your understanding through structured lessons and exercises, starting with Qdrant Essentials.
        link:
          url: /course/
          text: Explore Courses
        image:
          src: /img/dev-portal-learn/courses.png
          alt: ""
      - title: Technical Articles
        description: Explore vector search concepts, retrieval research, and the mechanisms behind Qdrant indexing, storage, and search.
        link:
          url: /articles/
          text: Explore Technical Articles
        image:
          src: /img/dev-portal-learn/articles.png
          alt: ""
  - partial: documentation/sections/cards-section
    title: Start with Your Task
    description: Take a direct path to a common search engineering task.
    cardsPartial: documentation/cards/docs-cards
    cardsPerRow: 2
    cards:
      - title: Build Your First Search
        description: Start with a small semantic search application and adapt it to your own data.
        link:
          url: /documentation/tutorials-basics/search-beginners-local/
          text: Open the Example
      - title: Evaluate Search Quality
        description: Choose an evaluation baseline before changing embeddings, retrieval, or ranking.
        link:
          url: /documentation/search-evaluation/
          text: Explore Search Evaluation
      - title: Deploy and Scale
        description: Plan tenant isolation, access control, and production growth around your workload.
        link:
          url: /documentation/deploy-and-scale/
          text: Explore Deploy and Scale
      - title: Operate and Maintain
        description: Plan bulk imports, memory placement, and predictable search latency.
        link:
          url: /documentation/operate-and-maintain/
          text: Explore Operate and Maintain
      - title: Search Design
        description: Choose embedding models and filter results for your application.
        link:
          url: /documentation/search-design/
          text: Explore Search Design
      - title: Tune Search Results
        description: Follow the retrieval tuning series to test candidate depth, fusion, reranking, and memory choices.
        link:
          url: /documentation/search-tuning/
          text: Explore Search Tuning
      - title: Glossary
        description: Look up search terms such as cosine similarity, BM25, and embeddings.
        link:
          url: /learn/glossary/
          text: Browse the Glossary
      - title: Watch Talks & Tutorials
        description: Learn from video walkthroughs, technical talks, and conversations with the Qdrant team.
        link:
          url: https://www.youtube.com/channel/UC6ftm8PwH1RU_LM1jwG0LQA
          text: Watch on YouTube
---

# Learn

Choose Guides for practical decisions, Tutorials & Examples for an implementation, Courses for structured study, or Technical Articles for concepts, research, and engine mechanisms.

## Read More

- [Guides](/documentation/guides/)
- [Tutorials & Examples](/learn/examples/)
- [Courses](/course/)
- [Technical Articles](/articles/)
- [Glossary](/learn/glossary/)
- [Videos on YouTube](https://www.youtube.com/channel/UC6ftm8PwH1RU_LM1jwG0LQA)

Start with the resource that answers your current question.
