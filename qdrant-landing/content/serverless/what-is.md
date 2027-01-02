---
section: with-without
weight: 20
header:
  title: What Is Qdrant Serverless?
  description: Qdrant Serverless is built for multitenant applications, with no node sizes, shard counts, or capacity to plan. It runs the Qdrant engine, with filterable HNSW, hybrid search, and multivectors through the same Query API.
use:
  title: Workloads That Fit Serverless
  description: Serverless fits many small tenants and traffic that comes and goes.
  items:
  - title: Multitenant AI Applications
    text: Serve thousands of small, isolated tenants, each searching only its own vectors, on capacity that follows their combined traffic.
  - title: Bursty or Occasional Traffic
    text: Run internal tools, agent memory, and long-tail features on query capacity that follows your traffic. Stored data stays an ongoing cost.
  - title: Prototypes That Grow Into Products
    text: Give early products production vector search from the first day, on the same Query API as they grow.
avoid:
  title: When a Dedicated Cluster Fits Better
  items:
  - title: Sustained, Heavy Traffic
    text: For a sustained high volume of queries or writes with strict latency targets, a dedicated Qdrant Cloud cluster gives consistent performance and usually costs less at steady utilization.
  - title: Large Tenants That Are Always Active
    text: When one large tenant is busy all the time, a cluster sized for it gives steadier latency.
  - title: Full Control or Network Isolation
    text: If you need full control of the infrastructure or network isolation, choose a dedicated Qdrant Cloud cluster, Hybrid Cloud, or Private Cloud.
---
