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

![Discord's ML teams use Qdrant for similarity search behind recommendations and relevance. The ML Platform team built a standard path on Qdrant Hybrid Cloud, inside Discord's own cloud, and made new clusters self-serve. Discord has run Qdrant in production for more than three years. The other two metrics are placeholders.](/blog/case-study-discord/bento_box.png)

Discord is the communications platform that enables users to build meaningful connections around the joy of playing games through voice, video, and text features. More than 90 million people use <a href="https://discord.com/company" target="_blank">Discord</a> every day. Much of that experience runs on machine learning (ML), including the similar games shown on a game's profile and the relevance models for the Discord Shop.

The ML teams behind those features work on recommendations, relevance, safety, and search, and many of them need the same thing to innovate: similarity search over vectors, with filters, at high accuracy. It also has to be fast. Discord wants retrieval latency as low as possible, so vector search is never the bottleneck.

Discord's Safety ML team deployed open-source Qdrant with its Helm chart more than three years ago. It worked well, and other teams copied it, each with its own configuration and its own monitors. In time, Qdrant ran in Kubernetes clusters across the company, and it was hard to see all of it in one place.

The ML Platform team kept the engine and built one standard path for it on [Qdrant Hybrid Cloud](https://qdrant.tech/hybrid-cloud/). A new Qdrant cluster is now defined in Terraform, runs inside Discord's own cloud, and comes up monitored. Teams still start Qdrant deployments on their own and ship features without waiting on the ML Platform team. Each new cluster is defined in the same Terraform as the others, where the ML Platform team can see it and improve every cluster with one change.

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

The team then presented the setup at an internal show-and-tell: how they built the ingestion service and what it was doing in production. While other engineers began experimenting with other vector search options at the time, Qdrant's Helm chart fit the way Discord already managed Kubernetes deployments. So it became a popular choice for teams to stand up on their own.

## ML Platform Makes Qdrant Easy For Every Team

August Karlstedt, an engineer on the ML Platform team, first deployed and tuned Qdrant instances himself. And he saw the work that went into individual deployments.

Every team ran its own Helm chart, with its own configuration somewhere in the repository, which made it hard to apply the same best practices everywhere. Qdrant ran in many Kubernetes clusters, so it was hard to track every instance and tell production from staging. Each team set up its own monitors.

Tuning was manual, and balancing even one instance against its load took many hours.

## Managed Qdrant Inside Discord's Own Cloud

The ML Platform team set out to simplify infrastructure for other ML engineers, and search had to keep running in Discord's own cloud.

Qdrant Hybrid Cloud fit both goals. The Qdrant Kubernetes operator and Cloud Agent run inside Discord's cluster. And every connection to Qdrant Cloud is outbound: the agent receives management instructions, and telemetry, metrics, and status go back.

{{< quote
  text="We do like to manage our own infra. Being able to run everything within our own cloud, our own managed environment, is critical."
  name="August Karlstedt"
  avatar="/img/customers/august-karlstedt.png"
  role="Senior Software Engineer, Machine Learning"
  company="Discord"
  logo="/img/customers-case-studies-logo/discord.svg" >}}

Migrating from open source was simple. Hybrid Cloud runs the engine and the Kubernetes model that teams already used, which August describes as starting "10 steps ahead." Discord stood up its infrastructure with Terraform, and Qdrant's [Terraform provider](https://qdrant.tech/documentation/hybrid-cloud/automation/) let the ML Platform team manage Qdrant the same way, from one place.

Discord requires low retrieval latency and low CPU and memory use, so clusters can run on smaller hardware. Reliability is also paramount.

## Terraform Puts Staging and Production on the Golden Path

The ML Platform team built a single path for every team to follow. When it improves something, it applies Terraform and every cluster gets the change. The move also let the team consolidate the node pools that Qdrant deployments had been spread across.

{{< quote
  text="We have a stage deployment, we have a production deployment, we set up our own monitors. Everybody's now following this path, so it helped standardize across the board."
  name="August Karlstedt"
  avatar="/img/customers/august-karlstedt.png"
  role="Senior Software Engineer, Machine Learning"
  company="Discord"
  logo="/img/customers-case-studies-logo/discord.svg" >}}

The first migration was a deployment the ML Platform team owned itself: the one behind DERE, [Discord's Entity-Relationship Embeddings](https://discord.com/blog/learning-from-structure-discords-entity-relationship-embeddings), which represent users, servers, and games as vectors.

The team defined a Hybrid Cloud cluster in Terraform and let it sit empty. Then it wrote to the old deployment and the new cluster simultaneously, checked that both sides looked right, scaled the new one as needed, and made a clean cutover.

And when they decommissioned the old Helm deployment, they realized that it had been running on node pools scaled up well beyond what it needed. They removed it, recovering some of that cost.

## Embeddings, Game Similarity, and Shop Relevance Run on Qdrant

Across applied ML, Qdrant's composable approach to vector search has met the needs of very different applications. Discord uses Qdrant for several kinds of problems:

- DERE embeddings and user affinity
- Game similarity, which shows similar games on a game's profile
- Shop relevance, with relevance models for the Discord Shop

**[Placeholder video: a public feature that uses Qdrant, such as similar games on a game profile.]**

Those teams use the same engine with different data, filters, and query shapes. Greg Tobkin, who leads the ML Platform team, puts that range down to how much a single query can express.

{{< quote
  text="The query expressiveness has been very helpful. It lets different users build different apps around the same retrieval backend. We're seeing organic deployments of new collections for similarity-based retrieval, and I don't think we've had a feature request to add more business logic on top of the underlying engine."
  name="Greg Tobkin"
  avatar="/img/customers/greg-tobkin.png"
  role="Engineering Manager, ML & AI Platform"
  company="Discord"
  logo="/img/customers-case-studies-logo/discord.svg" >}}

## Applied ML Teams Stand Up Their Own Clusters

Teams now stand up Hybrid Cloud deployments without involving the ML Platform team. By the time they hear about a new cluster, it is working and monitored. One applied ML engineer migrated a deployment from one type of embeddings to a new one without help from the platform team.

{{< quote
  text="Qdrant Hybrid Cloud dramatically simplified deployments. Now, we have more use cases than ever, and more coming."
  name="August Karlstedt"
  avatar="/img/customers/august-karlstedt.png"
  role="Senior Software Engineer, Machine Learning"
  company="Discord"
  logo="/img/customers-case-studies-logo/discord.svg" >}}

For the ML engineer, vector search has become a small step on the way to a feature. As August puts it, the people using those features don't need to know anything about vector search, "and that's the best part."

**[Placeholder: a number from Discord goes here.]**

## What's Next: More Teams Trying Ideas

August expects more teams to try ideas on Qdrant and more experiments to run. On the platform side, he is configuring how the ML Platform team handles its own node pools and clusters so the path gets easier still.

{{< quote
  text="Discord has been deploying some form of Qdrant for three-plus years now, and the different ways we've adopted Qdrant for retrieval have grown."
  name="Greg Tobkin"
  avatar="/img/customers/greg-tobkin.png"
  role="Engineering Manager, ML & AI Platform"
  company="Discord"
  logo="/img/customers-case-studies-logo/discord.svg" >}}

## From One Helm Chart to an Entire Platform

Qdrant spread at Discord because any team could deploy the Helm chart on its own. The ML Platform team kept that independence and the engine those teams had chosen, and changed how new clusters get deployed: in Hybrid Cloud environments inside Discord's own Kubernetes cluster, defined in Terraform and covered by shared monitors. Vectors and payloads stay in Discord's cloud. The next team that needs similarity search can stand up a cluster without waiting on the ML Platform team, and its cluster will be defined in the same Terraform as the others. As August puts it, "It's all in one nice location."

Running open-source Qdrant across many teams? See how [Qdrant Hybrid Cloud](https://qdrant.tech/hybrid-cloud/) runs managed clusters inside your own Kubernetes environment, or [talk to us](https://qdrant.tech/contact-us/).
