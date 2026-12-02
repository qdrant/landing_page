---
section: with-without
weight: 20
header:
  title: What Is Qdrant Serverless?
  description: Serverless vector search removes the cluster from the equation. You don't choose node sizes, plan capacity, or manage scaling. Instead, just create a collection, send vectors, and search. Pricing is based on usage. It runs on the same engine and the same API as other Qdrant deployment, including filtered search, hybrid search, and multivector support.
use:
  title: When to Use It
  description: Serverless is built for workloads where provisioned capacity isn't the best fit.
  items:
  - title: Multitenant AI Applications
    text: SaaS products where each customer has their own set of vectors that only they can access. Thousands of small, isolated tenants without running a cluster sized for their sum.
  - title: Spiky or Idle Workloads
    text: Applications with bursty, unpredictable, or infrequent traffic. Internal tools, agent memory, and long-tail features that don't justify dedicated compute.
  - title: Fast Starts, Small Footprints
    text: Prototypes and early products that need production-grade vector search from day one without capacity planning. Start small, grow without re-architecting.
avoid:
  title: When Not to Use It
  items:
  - title: Sustained, Latency-Critical Traffic
    text: If your workload runs a sustained high query volume with strict latency requirements, a dedicated cluster gives you consistent, predictable performance and is usually more cost-effective at constant utilization.
  - title: Non-Multitenant Use Case
    text: If you have a non-multitenant use case or small set of very large tenants, it may not be a good fit.
  - title: Full Control or Network Isolation
    text: If you need full infrastructure control or network isolation, look at Qdrant Cloud (dedicated), Hybrid Cloud or Private Cloud.
note: The right tool depends on your workload, which is what the waitlist form asks about.
---
