---
draft: false
title: "How Discord's ML Platform Team Made Vector Search Self-Serve"
short_description: "Teams across Discord each ran open-source Qdrant their own way. The ML Platform team built one path on Qdrant Hybrid Cloud, inside Discord's own cloud, and made new clusters self-serve."
description: "Discord's Safety ML team deployed open-source Qdrant with a Helm chart more than three years ago, and other teams followed. How the ML Platform team standardized on Qdrant Hybrid Cloud with Terraform, kept data inside Discord's own cloud, and let ML teams ship similarity search without waiting on the platform team."
preview_image: /blog/case-study-discord/social_preview.png
social_preview_image: /blog/case-study-discord/social_preview.png
date: 2026-12-15T00:00:00.000Z
author: Daniel Azoulai
featured: false
tags:
  - Discord
  - case study
  - vector search
  - Hybrid Cloud
  - ML platform
  - recommendations
  - Terraform
partition: case-studies
---

![Discord's ML teams use Qdrant for similarity search behind recommendations and relevance. The ML Platform team built a standard path on Qdrant Hybrid Cloud, inside Discord's own cloud, and made new clusters self-serve. All vectors stay in Discord's cloud. The other two metrics are placeholders.](/blog/case-study-discord/bento_box.png)

More than 90 million people use <a href="https://discord.com/company" target="_blank">Discord</a> every day to talk and hang out around the games they play. Features like the similar games on a game's profile and relevance in the Discord Shop come from machine learning (ML) teams that all need the same thing: accurate similarity search over vectors, with filters. It also has to be fast. Discord wants retrieval latency as low as possible, so vector search is not the bottleneck.

Today, Discord runs [Qdrant Hybrid Cloud](https://qdrant.tech/hybrid-cloud/), a bring-your-own-cloud (BYOC) deployment inside its own infrastructure. This is the story of how Discord got there: from open-source deployments scattered across teams, where it was hard to see all of it in one place, to one standard path that takes the work of deploying Qdrant off its ML teams.

{{< quote
  text="The ML engineer types a few things, gets a deployment, uploads some vectors, and then they move on. And it makes Discord better as a whole."
  name="August Karlstedt"
  avatar="/img/customers/august-karlstedt.png"
  role="Senior Software Engineer, Machine Learning"
  company="Discord"
  logo="/img/customers-case-studies-logo/discord.svg"
  featured="true" >}}

## It Started with One Team and a Helm Chart

Discord's Safety ML team ran the first Qdrant deployment. They needed similarity search over embeddings at large scale, so they deployed open-source Qdrant with its Helm chart and managed it themselves.

The team then presented the setup at an internal show-and-tell: how they built the ingestion service and what it was doing in production. Some engineers were trying other vector search options at the time, but Qdrant's Helm chart fit the way Discord already managed Kubernetes deployments, and it became the popular choice for teams to stand up on their own.

## Every Team Ran Qdrant Its Own Way

August Karlstedt, an engineer on the ML Platform team, had deployed and tuned Qdrant instances himself, so he knew the work behind each one.

Every team ran its own Helm chart, with its own configuration somewhere in the repository, which made it hard to apply the same best practices everywhere. Qdrant ran in many Kubernetes clusters, so it was hard to track every instance and tell production from staging. Each team set up its own monitors. Tuning was manual, and balancing even one instance against its load took many hours.

![Before: each team runs open-source Qdrant from its own Helm chart, with its own configuration, in its own Kubernetes cluster inside Discord's cloud. After: every team defines clusters in one Terraform path on Qdrant Hybrid Cloud, still inside Discord's cloud.](/blog/case-study-discord/before-after.png)

## Managed Qdrant Inside Discord's Own Cloud

The ML Platform team set out to take that work off ML engineers, and search had to keep running in Discord's own cloud.

Qdrant Hybrid Cloud fit both goals. The Qdrant Kubernetes operator, Cloud Agent, and Prometheus Agent run inside Discord's cluster, and every connection to Qdrant Cloud is outbound: the Cloud Agent receives management instructions, and the Prometheus Agent sends metrics. Qdrant Cloud cannot see the data stored in the clusters and holds no Kubernetes or cloud provider credentials.

![Qdrant clusters, the operator, the Cloud Agent, and the Prometheus Agent run inside Discord's cloud. Three outbound-only connections on port 443 go to Qdrant Cloud: the Cloud Agent to the control plane, the Prometheus Agent to telemetry, and image pulls to the registry. Vectors and payloads stay in Discord's cloud.](/blog/case-study-discord/hybrid-boundary.png)

{{< quote
  text="We do like to manage our own infra. Being able to run everything within our own cloud, our own managed environment, is critical."
  name="August Karlstedt"
  avatar="/img/customers/august-karlstedt.png"
  role="Senior Software Engineer, Machine Learning"
  company="Discord"
  logo="/img/customers-case-studies-logo/discord.svg" >}}

Migrating from open source was simple. Hybrid Cloud runs the engine and the Kubernetes model that teams already used, which August describes as starting "10 steps ahead." Discord already stood up its infrastructure with Terraform, and Qdrant's [Terraform provider](https://qdrant.tech/documentation/hybrid-cloud/automation/) let the ML Platform team manage Qdrant the same way, from one place. The engine stayed the same, and so did what the team asks of it: low retrieval latency, low CPU and memory use so clusters can run on smaller hardware, and reliability first.

## One Golden Path, Defined in Terraform

The ML Platform team built a single path for every team to follow. When it improves something, it applies Terraform and every cluster gets the change. The move also let the team consolidate the node pools that Qdrant deployments had been spread across.

{{< quote
  text="We have a stage deployment, we have a production deployment, we set up our own monitors. Everybody's now following this path, so it helped standardize across the board."
  name="August Karlstedt"
  avatar="/img/customers/august-karlstedt.png"
  role="Senior Software Engineer, Machine Learning"
  company="Discord"
  logo="/img/customers-case-studies-logo/discord.svg" >}}

The first migration was a deployment the ML Platform team owned itself: the one behind DERE, [Discord's Entity-Relationship Embeddings](https://discord.com/blog/learning-from-structure-discords-entity-relationship-embeddings), which represent users, servers, and games as vectors. The team defined a Hybrid Cloud cluster in Terraform and let it sit empty. Then it wrote to the old deployment and the new cluster at the same time, checked that both sides looked right, scaled the new one as needed, and made a clean cutover.

Decommissioning the old Helm deployment showed that it had been running on node pools scaled well beyond what it needed. Removing it recovered some of that cost.

## Teams Stand Up Their Own Clusters

Teams now stand up Hybrid Cloud deployments without involving the ML Platform team. By the time the platform team hears about a new cluster, it is working and monitored. One applied ML engineer migrated a deployment from one type of embeddings to a new one without help from the platform team.

![The self-serve flow: an ML engineer defines a cluster in Terraform, gets a monitored Qdrant cluster, uploads vectors, and ships.](/blog/case-study-discord/self-serve-flow.png)

{{< quote
  text="Qdrant Hybrid Cloud simplified deployments. Now, we have more use cases than ever, and more coming."
  name="August Karlstedt"
  avatar="/img/customers/august-karlstedt.png"
  role="Senior Software Engineer, Machine Learning"
  company="Discord"
  logo="/img/customers-case-studies-logo/discord.svg" >}}

For the ML engineer, vector search has become a small step on the way to a feature. As August puts it, the people using those features don't need to know anything about vector search, "and that's the best part."

**[Placeholder: a number from Discord goes here.]**

## One Engine for Embeddings, Game Similarity, and Shop Relevance

Across applied ML, Qdrant's composable approach to vector search has met the needs of very different applications. Teams use the same engine with different data, filters, and query shapes, and Greg Tobkin, who leads the ML Platform team, puts that range down to how much a single query can express.

{{< quote
  text="The query expressiveness has been very helpful. It lets different users build different apps around the same retrieval backend. We're seeing organic deployments of new collections for similarity-based retrieval, and I don't think we've had a feature request to add more business logic on top of the underlying engine."
  name="Greg Tobkin"
  avatar="/img/customers/greg-tobkin.png"
  role="Engineering Manager, ML & AI Platform"
  company="Discord"
  logo="/img/customers-case-studies-logo/discord.svg" >}}

Discord uses Qdrant for several kinds of problems:

{{< tabs >}}
{{< tab label="DERE embeddings" >}}
DERE embeddings and user affinity. DERE represents users, servers, and games as vectors.

![Placeholder for a DERE diagram from Discord's engineering post.](/blog/case-study-discord/placeholder-dere.png)
{{< /tab >}}
{{< tab label="Game similarity" >}}
Game similarity, which shows similar games on a game's profile.

![Placeholder for a short recording of similar games on a game profile.](/blog/case-study-discord/placeholder-game-similarity.png)
{{< /tab >}}
{{< tab label="Shop relevance" >}}
Shop relevance, with relevance models for the Discord Shop.

![Placeholder for a short recording of the Discord Shop.](/blog/case-study-discord/placeholder-shop.png)
{{< /tab >}}
{{< /tabs >}}

## From One Helm Chart to an Entire Platform

Qdrant spread at Discord because any team could deploy the Helm chart on its own. The ML Platform team kept that independence and the engine those teams had chosen, and changed how new clusters get deployed: in Hybrid Cloud environments inside Discord's own Kubernetes cluster, defined in Terraform and covered by shared monitors. Vectors and payloads stay in Discord's cloud.

August expects more teams to try ideas on Qdrant and more experiments to run, and he is refining how the ML Platform team handles its own node pools and clusters so the path gets easier still. The next team that needs similarity search will define its cluster in the same Terraform as the others.

Running open-source Qdrant across many teams? See how [Qdrant Hybrid Cloud](https://qdrant.tech/hybrid-cloud/) runs managed clusters inside your own Kubernetes environment, or [talk to us](https://qdrant.tech/contact-us/).
