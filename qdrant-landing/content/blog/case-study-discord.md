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

More than 90 million people use <a href="https://discord.com/company" target="_blank">Discord</a> every day to talk and hang out around the games they play. Discord's machine learning (ML) teams work on recommendations, relevance, safety, and search, and many of them need the same thing: similarity search over vectors, with filters, at low latency.

Discord's Safety ML team deployed open-source Qdrant with its Helm chart more than three years ago. It worked well, and other teams copied it, each with its own configuration and its own monitors. In time, Qdrant ran in Kubernetes clusters across the company, and it was hard to see all of it in one place.

The ML Platform team kept the engine and built one standard path for it on [Qdrant Hybrid Cloud](https://qdrant.tech/hybrid-cloud/). A new Qdrant cluster is now defined in Terraform, runs inside Discord's own cloud, and comes up monitored. Teams still start Qdrant deployments on their own and ship features without waiting on ML Platform. Each new cluster is defined in the same Terraform as the others, where ML Platform can see it and improve every cluster with one change.

{{< quote
  text="The ML engineer types a few things, gets a deployment, uploads some vectors, and then they move on. And it makes Discord better as a whole."
  name="August Karlstedt"
  role="Senior Software Engineer, Machine Learning"
  company="Discord"
  logo="/img/customers-case-studies-logo/discord.svg"
  featured="true" >}}

## It Started with One Team and a Helm Chart

The first Qdrant deployment at Discord belonged to the Safety ML team. They needed similarity search over embeddings at large scale, so they deployed open-source Qdrant with its Helm chart and managed it themselves.

As August Karlstedt recalls it, the team then presented the setup at an internal show-and-tell: how they built the ingestion service and what it was doing in production. Word spread that it worked well, with low latency. Some engineers experimented with other vector search options at the time. The Qdrant Helm chart fit the way Discord already managed Kubernetes deployments, so it became the popular choice, and more teams stood up their own.

## Every Team Ran Qdrant Its Own Way

August spent a stretch on the applied ML side, where he deployed and tuned Qdrant instances himself. Back on ML Platform, he could see what organic adoption had produced.

Every team ran its own Helm chart, with its own configuration somewhere in the repository, which made it hard to apply the same best practices everywhere. Qdrant ran in many Kubernetes clusters, so it was hard to track every instance and tell production from staging. Each team set up its own monitors.

Tuning was manual too. Balancing one instance against its load took many hours, and the result was specific to that instance. August doesn't have a count of the hours. He knows it was a lot, multiplied by every deployment.

## Managed, but Inside Discord's Own Cloud

ML Platform wanted to automate that work until ML engineers no longer saw it. Discord also prefers to run its own infrastructure and keep its data inside its own cloud.

{{< quote
  text="We do like to manage our own infra. Being able to run everything within our own cloud, our own managed environment, that's huge."
  name="August Karlstedt"
  role="Senior Software Engineer, Machine Learning"
  company="Discord"
  logo="/img/customers-case-studies-logo/discord.svg" >}}

Qdrant Hybrid Cloud fit both goals. A Kubernetes operator and a cloud agent run inside the customer's cluster. The agent makes outbound connections only: it receives management instructions from Qdrant Cloud and sends back telemetry, metrics, and status. Qdrant Cloud cannot see the data stored in the clusters and holds no Kubernetes or cloud provider credentials.

The step from open source was short. Hybrid Cloud runs the engine and the Kubernetes model that teams already used, which August describes as starting "10 steps ahead." Discord stands up its infrastructure with Terraform, and Qdrant's [Terraform provider](https://qdrant.tech/documentation/hybrid-cloud/automation/) let ML Platform manage Qdrant the same way, from one place.

Asked what ML Platform wants from a vector search engine, August lists low retrieval latency and low CPU and memory use, so clusters can run on smaller hardware. Reliability comes first: what happens when a node goes down, and how quickly the cluster recovers.

## One Golden Path for Staging and Production

ML Platform built a single path for every team to follow.

{{< quote
  text="We have a stage deployment, we have a production deployment, we set up our own monitors. Everybody's now following this path, so it helped standardize across the board."
  name="August Karlstedt"
  role="Senior Software Engineer, Machine Learning"
  company="Discord"
  logo="/img/customers-case-studies-logo/discord.svg" >}}

The move also let the team consolidate the node pools that Qdrant deployments had been spread across. When ML Platform improves something, it applies Terraform and every cluster gets the change.

The first migration was a deployment ML Platform owned itself: the one behind DERE, [Discord's Entity-Relationship Embeddings](https://discord.com/blog/learning-from-structure-discords-entity-relationship-embeddings), which represent users, servers, and games as vectors. August calls it the guinea pig. Setup was the easy part. The team defined a Hybrid Cloud instance in Terraform and let it sit empty. Then it wrote to the old and new instances at the same time, checked that both sides looked right, scaled the new one as needed, and made a clean cutover. August recommends dual writes to anyone making the same move.

Decommissioning the old Helm deployment brought a surprise. It had been running on node pools scaled up well beyond what it needed, so removing it recovered some of that cost.

**[Placeholder image: the golden path. An ML engineer defines a cluster in Terraform. It runs in a Hybrid Cloud environment inside Discord's Kubernetes cluster, next to the operator and cloud agent, with metrics going to Discord's monitoring. Outside Discord's cloud, the Qdrant Cloud control plane receives telemetry only.]**

## What Runs on Qdrant

Across applied ML, Discord uses Qdrant for several kinds of problems:

- DERE embeddings and user affinity
- Game similarity, which shows similar games on a game's profile
- Shop relevance, with relevance models for the Discord Shop

**[Placeholder video: a public feature that uses Qdrant, such as similar games on a game profile.]**

Those teams use the same engine with different data, filters, and query shapes. Greg Tobkin, who leads ML Platform, puts that range down to how much a single query can express.

{{< quote
  text="The query expressiveness has been very helpful. It lets different users build different apps around the same retrieval backend. We're seeing organic deployments of new collections for similarity-based retrieval, and I don't think we've had a feature request to add more business logic on top of the underlying engine."
  name="Greg Tobkin"
  role="Senior Engineering Manager, ML Platform"
  company="Discord"
  logo="/img/customers-case-studies-logo/discord.svg" >}}

## Teams Ship Without Waiting on ML Platform

The clearest change is who does the work. Teams now stand up Hybrid Cloud deployments without involving ML Platform, and August sometimes learns about a new one only after it is running. By then it works and it's monitored, and he counts that as a good sign. One applied ML engineer migrated a deployment from one type of embeddings to a new one without help from the platform team.

{{< quote
  text="It simplified things. We have more use cases than ever. We're able to do cost savings."
  name="August Karlstedt"
  role="Senior Software Engineer, Machine Learning"
  company="Discord"
  logo="/img/customers-case-studies-logo/discord.svg" >}}

For the ML engineer, vector search has become a small step on the way to a feature. As August puts it, the people using those features don't need to know anything about vector search, "and that's kind of the beautiful part."

**[Placeholder: one number from Discord goes here, such as Qdrant clusters in production, teams using the platform, or the time to stand up a new cluster before and after.]**

## Built with Qdrant's Engineers

Discord's engineers were working with Qdrant's well before Hybrid Cloud. About a year and a half ago, a couple of engineers on Greg's team went back and forth with the Qdrant team on an early retrieval project. Greg recalls fixes going upstream to open-source Qdrant during that work, including one that Qdrant's CTO, Andrey Vasnetsov, wrote in response to Discord's feedback.

{{< quote
  text="We weren't just A/B testing Qdrant as one option among many. We liked it, and we wanted it to become an even better offering."
  name="Greg Tobkin"
  role="Senior Engineering Manager, ML Platform"
  company="Discord"
  logo="/img/customers-case-studies-logo/discord.svg" >}}

## What's Next: More Teams Trying Ideas

August expects more teams to try ideas on Qdrant and more experiments to run. On the platform side, he is buttoning down how ML Platform handles its own node pools and clusters so the path gets easier still.

{{< quote
  text="Discord has been deploying some form of Qdrant for three-plus years now, and the different ways we've adopted Qdrant for retrieval have grown."
  name="Greg Tobkin"
  role="Senior Engineering Manager, ML Platform"
  company="Discord"
  logo="/img/customers-case-studies-logo/discord.svg" >}}

## From One Helm Chart to a Platform

Qdrant spread at Discord because any team could deploy the Helm chart on its own. ML Platform kept that independence and the engine those teams had chosen, and changed how new clusters get deployed: in Hybrid Cloud environments inside Discord's own Kubernetes cluster, defined in Terraform and covered by shared monitors. Vectors and payloads stay in Discord's cloud. The next team that needs similarity search can stand up a cluster without waiting on ML Platform, and its cluster will be defined in the same Terraform as the others. As August puts it, "It's all in one nice location."

Running open-source Qdrant across many teams? See how [Qdrant Hybrid Cloud](https://qdrant.tech/hybrid-cloud/) runs managed clusters inside your own Kubernetes environment, or [talk to us](https://qdrant.tech/contact-us/).
