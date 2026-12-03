---
draft: false
title: "How Webdox Scaled Its Contract AI with Qdrant Cloud"
short_description: "Webdox's contract AI reached the limit of its first vector search plan. On Qdrant Cloud, its platform team runs every cluster over private networking in Google Cloud."
description: "Webdox runs contract lifecycle management in more than 13 Latin American countries. How it moved the vector search behind Brain Companion and Legal Whisper to Qdrant Cloud, why availability and low risk came before cost, and how it tunes precision and speed per product."
preview_image: /blog/case-study-webdox/social_preview.png
social_preview_image: /blog/case-study-webdox/social_preview.png
date: 2026-12-15T00:00:00.000Z
author: Daniel Azoulai
featured: false
tags:
  - Webdox
  - case study
  - vector search
  - legal tech
  - contract lifecycle management
  - payload filtering
  - Qdrant Cloud
partition: case-studies
---

![Webdox runs contract lifecycle management for companies in 13+ Latin American countries. Its AI products answer questions about contracts and Chilean law on Qdrant Cloud, over private networking in Google Cloud. Every Qdrant cluster connects over private networking. The other two metrics are placeholders.](/blog/case-study-webdox/bento_box.png)

<a href="https://www.webdoxclm.com/en/" target="_blank">Webdox</a> runs contract lifecycle management (CLM) for enterprise and mid-market companies in more than 13 countries across Latin America. Legal, procurement, and commercial teams use it to draft contracts, negotiate them with counterparties, sign them, and track their obligations afterward.

Webdox now puts AI on top of that work. Users can ask questions about their contracts and about Chilean law, and all of it runs on vector search. The first setup, on Pinecone, reached the limit of the plan Webdox was on, and the upgrade path would have cost more. The team tested alternatives and found Qdrant the easiest to build on, with the freedom to scale as it chose, so Webdox moved to [Qdrant Cloud](https://qdrant.tech/cloud/). Its clusters now run in Google Cloud over private networking, and a platform team operates them.

{{< quote
  text="Webdox works with contracts. If a contract isn't available, that's a very serious problem. If we serve incorrect information, that's a very serious problem. So we must have availability and high accuracy."
  name="Marcelo Clavel"
  role="Cloud Architect"
  company="Webdox"
  logo="/img/customers-case-studies-logo/webdox.svg"
  featured="true" >}}

## Legal Whisper Is Built Around Vector Search

Legal Whisper began as a research assistant for Chilean lawyers. A lawyer asks a question and gets an answer drawn from Chilean legislation, regulation, and case law. To build it, Webdox needed an efficient way to search that body of law, which is how the team came to vector search.

Luis Tapia, Webdox's Head of Engineering, describes what the product is built on.

{{< quote
  text="Legal Whisper is mainly an AI product, and it's built around vector search. It combines semantic and lexical search with a language model to answer questions about Chilean legislation."
  name="Luis Tapia"
  role="Head of Engineering"
  company="Webdox"
  logo="/img/customers-case-studies-logo/webdox.svg" >}}

Legal Whisper has since moved inside the CLM. When a counterparty rejects a clause or asks for a change, it recommends what the team should check from a legal standpoint.

Usage climbs quickly when Webdox invites its CLM customers to try the product. Marcelo Clavel, who leads Webdox's platform team, says Qdrant has absorbed the load Webdox has put on it.

## Outgrowing the First Setup

Webdox started its AI work on Pinecone. As usage grew, the team was keeping a very large number of vectors in one collection, and it reached the top of what its plan could serve.

By then the team had already had to restructure its data, with less data than it holds today, and volumes were still growing.

## Testing Alternatives on Scale, Machine Count, and Requests per Second

Luis searched for vector search engines, built a shortlist from the top results, and tested the candidates. They tested how each engine scaled, how the server performed, how many machines it needed, and how many requests per second it handled, because Legal Whisper sends search a lot of traffic. The team also looked at options inside Google Cloud, where Webdox runs.

For Luis, Qdrant was the easiest to start building on. The documentation covered what the team needed, and the Docker images let engineers run it on local servers and begin testing. He also wanted out of the constraint that had started the search. With Qdrant, Webdox could run the engine on its own servers or on Qdrant Cloud and decide for itself how to scale.

Marcelo joined Webdox during the migration. He knew Qdrant from its open-source project, and for production he wanted a vendor that would work closely with his team.

{{< quote
  text="We needed a partner like Qdrant that could absorb this flow of data and scale at the same pace."
  name="Marcelo Clavel"
  role="Cloud Architect"
  company="Webdox"
  logo="/img/customers-case-studies-logo/webdox.svg" >}}

Marcelo selects vendors on availability, security, and scalability first, ahead of features and cost. For him, that order is about managing risk, because Webdox's customers depend on their contracts and a contract they can't reach is a serious problem.

## Moving the Data Through Webdox's Own Pipeline

Webdox re-sent its documents through its own ingestion pipeline into Qdrant, and it used the move to drop data that no longer made sense to keep. The team has since started using Qdrant's open-source [migration tool](https://qdrant.tech/documentation/migrate-to-qdrant/), which copies data directly from other engines. Marcelo says it has let the team run tests and connect without problems.

## Private Networking and One Console for the Platform Team

Webdox runs on Google Cloud, and so do its Qdrant Cloud clusters. Every cluster connects through Google Private Service Connect, so traffic between Webdox's services and its Qdrant clusters stays on Google's private network. That suits a company whose product holds other companies' contracts. Webdox is certified on ISO 27001 and SOC 2, and it says it was the first CLM in Latin America certified on ISO 42001, the AI management standard.

{{< quote
  text="For us, security and not going over the internet mattered. All of our clusters connect internally through Private Service Connect, and it's one of the security features we use most."
  name="Marcelo Clavel"
  role="Cloud Architect"
  company="Webdox"
  logo="/img/customers-case-studies-logo/webdox.svg" >}}

Marcelo's team runs Qdrant alongside the rest of Webdox's infrastructure. Developers create their own development clusters and work in them freely, and the platform team joins when a project moves to release. Cluster layout, cost, and security settings are managed in one place, the Qdrant Cloud console.

When the team needs help, it talks to Qdrant engineers directly. Marcelo says that channel sped up Webdox's adoption, and Luis says configuration advice from Qdrant made the server work better.

{{< quote
  text="From an administration and infrastructure standpoint, I'm very happy with Qdrant. It works quite well, and our developers are happy with it too."
  name="Marcelo Clavel"
  role="Cloud Architect"
  company="Webdox"
  logo="/img/customers-case-studies-logo/webdox.svg" >}}

## Precision for Legal Research, Speed for Contract Questions

Webdox now has several search use cases on Qdrant, and they ask for different things. Legal Whisper handles legal research, and Brain Companion answers questions about a single contract. The team tunes search for the person asking. Lawyers are used to waiting for an answer, so legal research gets as much precision as the system can give.

{{< quote
  text="Two laws can be very similar on two topics, and one word can change how the law is understood. In that case, precision is essential."
  name="Luis Tapia"
  role="Head of Engineering"
  company="Webdox"
  logo="/img/customers-case-studies-logo/webdox.svg" >}}

Questions about a single contract are different. A business user wants the answer quickly and needs less precision, so there Webdox is looking at [quantization](https://qdrant.tech/documentation/manage-data/quantization/) to make vectors smaller and responses faster. Marcelo expects it to bring larger savings as more projects adopt it.

Across both, Webdox uses metadata [filters](https://qdrant.tech/documentation/search/filtering/) heavily to cut down what each search has to look at. Qdrant handles semantic retrieval. Webdox pairs it with a keyword engine and fuses the two result sets before ranking. Its agentic CLM features also store conversation context as vectors, so an agent can recall what a user was looking for earlier in a long workflow.

Luis says retrieval is the fast part of the pipeline. When a response is slow, the time goes to the language model.

## Lower Risk as the AI Products Multiply

Marcelo sums up what Qdrant gives Webdox as availability and low risk. In practice, Webdox now adds nodes, memory, or clusters as usage grows instead of waiting on a plan limit, and contract data reaches search over a private connection.

Vector search started with one product. Several projects use Qdrant now, among them Brain Companion, Legal Whisper, a 360 view that lets users ask how a contract has changed over time, and agent memory. Marcelo says Qdrant will be Webdox's main engine for the projects ahead.

{{< quote
  text="We have a lot of uses for vectors. It's now in basically every part of the product."
  name="Luis Tapia"
  role="Head of Engineering"
  company="Webdox"
  logo="/img/customers-case-studies-logo/webdox.svg" >}}

## What's Next: More AI Across the Contract Lifecycle

Webdox keeps adding AI features, and each one adds vectors. That makes capacity planning the team's main challenge.

{{< quote
  text="Every day we have a new feature, a new idea. We have something projected, and tomorrow we think of a new idea and the projections go very, very high."
  name="Luis Tapia"
  role="Head of Engineering"
  company="Webdox"
  logo="/img/customers-case-studies-logo/webdox.svg" >}}

Webdox is confident it can handle that growth. Luis says that with Qdrant the team can scale the way it needs to, on its own servers or in Qdrant Cloud.

The features ahead build on each other. Data extracted from contracts becomes metadata that searches can filter on. Account-level summaries then show every contract with one counterparty, where the relationship stands, and how it has changed.

Building AI on documents where a wrong answer has consequences? Start on [Qdrant Cloud](https://qdrant.tech/cloud/), or [talk to us](https://qdrant.tech/contact-us/) about private networking.
