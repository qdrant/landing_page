---
section: hero
weight: 10
layout: split
kicker: Edge Vector Search
title: Run Vector Search On Device
description: Qdrant Edge is an embedded vector search engine that runs inside your application process, with no Docker, no background service, and an install footprint of around 11 MB. Ship it on robots, kiosks, home assistants, and mobile phones, or anywhere connectivity is limited or intermittent, then sync with a central Qdrant server when you need to.
primary:
  label: Get Started
  href: "/documentation/edge/edge-quickstart/"
secondary:
  label: Read Documentation
  href: "/documentation/edge/"
note:
  text: Qdrant Edge is in beta as of August 2026. The API and functionality may change in future releases.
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
