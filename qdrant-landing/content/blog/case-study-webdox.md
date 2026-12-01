---
draft: false
title: "How Webdox Outgrew Its First Vector Search Setup and Moved Its Contract AI to Qdrant Cloud"
short_description: "Webdox's contract AI reached the limit of its first vector search plan. On Qdrant Cloud, a platform team of three runs every cluster over private networking in Google Cloud."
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

![Webdox runs contract lifecycle management for companies in 13+ Latin American countries. Its AI products answer questions about contracts and Chilean law on Qdrant Cloud, over private networking in Google Cloud. Three people run the platform, and every Qdrant cluster connects over private networking. The third metric is a placeholder.](/blog/case-study-webdox/bento_box.png)

<a href="https://www.webdoxclm.com/en/" target="_blank">Webdox</a> runs contract lifecycle management (CLM) for enterprise and mid-market companies in more than 13 countries across Latin America. Legal, procurement, and commercial teams use it to draft contracts, negotiate them with counterparties, sign them, and track their obligations afterward. For those teams, a contract that can't be found or an answer that's wrong is a business problem.

Webdox now puts AI on top of that work. Brain Companion answers questions about a contract, and Legal Whisper answers questions about Chilean law. Both run on vector search. The first setup, on Pinecone, reached the limit of the plan Webdox was on, and the upgrade path would have cost more. Webdox tested alternatives and moved to [Qdrant Cloud](https://qdrant.tech/cloud/). Its clusters now run in Google Cloud over private networking, and a platform team of three operates them.

{{< quote
  text="Webdox works with contracts. If a contract isn't available, that's a very serious problem. If we serve incorrect information, that's a very serious problem. We have to be exact."
  name="Marcelo Clavel"
  role="Cloud Architect"
  company="Webdox"
  logo="/img/customers-case-studies-logo/webdox.svg"
  featured="true" >}}

## Legal Whisper Can't Answer Without Retrieval

Legal Whisper began as a research assistant for Chilean lawyers. A lawyer asks a question, and the product combines semantic search, keyword search, and a language model to answer from Chilean legislation, regulation, and case law.

Luis Tapia, Webdox's Head of Engineering, describes how much rides on retrieval.

{{< quote
  text="The product is built around vector search. Without the vectors, we basically can't answer anything."
  name="Luis Tapia"
  role="Head of Engineering"
  company="Webdox"
  logo="/img/customers-case-studies-logo/webdox.svg" >}}

Legal Whisper has since moved inside the CLM. When a counterparty rejects a clause or asks for a change, it recommends what the team should check from a legal standpoint.

Its traffic comes in bursts. Legal Whisper is a new product in a new market for Webdox, so day-to-day volume is low. Then Webdox runs a free demo and invites its CLM customers, and requests jump as a much larger group of users tries the product for the first time.

## Outgrowing the First Setup on Pinecone

Webdox started its AI work on Pinecone. As usage grew, the team was keeping a very large number of vectors in one collection, and it reached the top of what its plan could serve.

Pinecone's answer was its serverless product, which Luis says would have cost Webdox more. By then the team had already had to restructure its data on Pinecone, with less data than it holds today, and volumes were still growing.

## Testing Alternatives on Scale, Machine Count, and Requests per Second

Luis searched for vector search engines, built a shortlist from the top results, and tested the candidates. The tests measured how each engine scaled, how the server performed, how many machines it needed, and how many requests per second it handled, because Legal Whisper sends search a lot of traffic. The team also looked at options inside Google Cloud, where Webdox runs.

For Luis, Qdrant was the easiest to start building on. The documentation covered what the team needed, and the Docker images let engineers run it on local servers and begin testing. He also wanted out of the constraint that had started the search. With Qdrant, Webdox could run the engine on its own servers or on Qdrant Cloud and decide for itself how to scale.

Marcelo Clavel, who leads the platform team, joined Webdox during the migration. He knew Qdrant from its open-source project, and for production he wanted a vendor that would work closely with his team.

{{< quote
  text="We needed a partner like Qdrant that could absorb this flow of data and scale at the same pace."
  name="Marcelo Clavel"
  role="Cloud Architect"
  company="Webdox"
  logo="/img/customers-case-studies-logo/webdox.svg" >}}

Asked how he would make the case to Webdox's leadership, Marcelo says cost isn't the main idea. He points to availability and low risk. Availability, security, and scalability come first for him, ahead of features and cost.

## Moving the Data Through Webdox's Own Pipeline

Webdox didn't copy its vectors across. The team re-sent its documents through its own ingestion pipeline and loaded them into Qdrant, and it used the move to drop data that no longer made sense to keep. Marcelo calls the process painful, mostly because of the volume and the sorting.

Later the team found Qdrant's open-source [migration tool](https://qdrant.tech/documentation/migrate-to-qdrant/), which copies data directly from other engines, and has used it since for tests.

## Private Networking and a Platform Team of Three

Webdox runs on Google Cloud, and so do its Qdrant Cloud clusters. Every cluster connects through Google Private Service Connect, so traffic between Webdox's services and its Qdrant clusters stays on Google's private network. That suits a company whose product holds other companies' contracts. Webdox is certified on ISO 27001 and SOC 2, and it says it was the first CLM in Latin America certified on ISO 42001, the AI management standard.

{{< quote
  text="For us, security and not going over the internet mattered. All of our clusters connect internally through Private Service Connect, and it's one of the security features we use most."
  name="Marcelo Clavel"
  role="Cloud Architect"
  company="Webdox"
  logo="/img/customers-case-studies-logo/webdox.svg" >}}

Marcelo's team is three people, and it runs Qdrant alongside the rest of Webdox's infrastructure. Developers create their own development clusters and work in them freely, and the platform team joins when a project moves to release. Cluster layout, cost, and security settings are managed in one place, the Qdrant Cloud console.

When the team needs help, it talks to Qdrant engineers directly. Marcelo says that channel sped up Webdox's adoption, and Luis says configuration advice from Qdrant made the server work better.

{{< quote
  text="On the administration and infrastructure side, I'm fascinated. I love it, and it works quite well."
  name="Marcelo Clavel"
  role="Cloud Architect"
  company="Webdox"
  logo="/img/customers-case-studies-logo/webdox.svg" >}}

## Precision for Legal Research, Speed for Contract Questions

Webdox tunes search for the person asking. Lawyers are used to waiting for an answer, so legal research gets as much precision as the system can give.

{{< quote
  text="Two laws can be very similar on two topics, and one word can change how the law is understood. In that case, precision is essential."
  name="Luis Tapia"
  role="Head of Engineering"
  company="Webdox"
  logo="/img/customers-case-studies-logo/webdox.svg" >}}

For that product, Luis says the team uses little [quantization](https://qdrant.tech/documentation/manage-data/quantization/), which trades some precision for speed and memory. Questions about a single contract are different. A business user wants the answer quickly and needs less precision, so there Webdox is looking at quantization to make vectors smaller and responses faster. Marcelo expects it to bring larger savings as more projects adopt it.

Across both, Webdox uses metadata [filters](https://qdrant.tech/documentation/search/filtering/) heavily to cut down what each search has to look at. Qdrant handles semantic retrieval. Elasticsearch, which Webdox has run for about 10 years, handles keyword search, including the partial-word matching that contract search depends on, and Webdox fuses the two result sets before ranking. Its agentic CLM features also store conversation context as vectors, so an agent can recall what a user was looking for earlier in a long workflow.

Luis says retrieval is the fast part of the pipeline. When a response is slow, the time goes to the language model.

## Lower Risk as the AI Products Multiply

Marcelo sums up what Qdrant gives Webdox as availability and low risk. In practice, Webdox now adds nodes, memory, or clusters as usage grows instead of waiting on a plan limit, and contract data reaches search over a private connection.

Vector search started with one product. About five projects use Qdrant now, among them Brain Companion, Legal Whisper, a 360 view that lets users ask how a contract has changed over time, and agent memory. Marcelo says Qdrant will be Webdox's main engine for the projects ahead.

{{< quote
  text="We have a lot of uses for vectors. It's now in basically every part of the product."
  name="Luis Tapia"
  role="Head of Engineering"
  company="Webdox"
  logo="/img/customers-case-studies-logo/webdox.svg" >}}

**[Placeholder: numbers from Webdox go here. Customers using the AI features, data growth since the move, and cost against the serverless option.]**

## What's Next: More AI Across the Contract Lifecycle

Webdox keeps adding AI features, and each one adds vectors. That makes capacity planning the team's main challenge.

{{< quote
  text="Every day we have a new feature, a new idea. We have something projected, and tomorrow we think of a new idea and the projections go very, very high."
  name="Luis Tapia"
  role="Head of Engineering"
  company="Webdox"
  logo="/img/customers-case-studies-logo/webdox.svg" >}}

The features behind those projections build on each other. Data extracted from contracts becomes metadata that searches can filter on. Account-level summaries then show every contract with one counterparty, where the relationship stands, and how it has changed.

Building AI on documents where a wrong answer has consequences? Start on [Qdrant Cloud](https://qdrant.tech/cloud/), or [talk to us](https://qdrant.tech/contact-us/) about private networking.
