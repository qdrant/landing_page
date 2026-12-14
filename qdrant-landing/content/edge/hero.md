---
section: hero
weight: 10
layout: split
kicker: Edge Vector Search
title: Run Vector Search on Device
description: Qdrant Edge is an embedded vector search engine that runs in your application process. Ship it on robots, kiosks, home assistants, and phones, search offline, and sync with a Qdrant server when a connection is available.
primary:
  label: Get Started
  href: "/documentation/edge/edge-quickstart/"
secondary:
  label: Read the Documentation
  href: "/documentation/edge/"
note:
  text: Qdrant Edge is in beta. The API and functionality may change in future releases.
visual:
  name: code-panel
  title: python
  language: python
  code: |-
    pip install qdrant-edge-py

    from qdrant_edge import (
        Distance, EdgeConfig, EdgeShard,
        EdgeVectorParams, Query, QueryRequest,
    )

    config = EdgeConfig(
        vectors={"text": EdgeVectorParams(size=384, distance=Distance.Cosine)}
    )
    shard = EdgeShard.create("./edge", config)

    results = shard.query(
        QueryRequest(
            query=Query.Nearest(query_vector, using="text"),
            limit=10,
        )
    )
---
