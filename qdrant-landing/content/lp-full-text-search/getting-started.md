---
section: steps
weight: 40
layout: row
header:
  kicker: Get started
  title: Getting Started
steps:
  - title: Create a free cluster
    text: in the Qdrant Cloud Console.
  - title: Set scoring to true on a full-text index to rank with BM25.
    text: Create a full-text index on the payload field you want to search, then set scoring to true, and Qdrant ranks matching points using BM25.
  - title: Build the index from text already stored in your payload.
    text: If your points already contain the field, Qdrant builds the index from the text stored in the payload, so you can index existing data in place.
---
