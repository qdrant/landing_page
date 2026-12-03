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

<a href="https://www.webdoxclm.com/en/" target="_blank">Webdox</a> runs contract lifecycle management (CLM) for companies in more than 13 countries across Latin America. Legal, procurement, and commercial teams use it to draft, negotiate, sign, and track contracts.

Webdox users can ask questions about their contracts and about Chilean law, and the returned results all use vector search. The first vector search setup, on Pinecone, reached its plan limit, and upgrading would have cost more.

The team tested alternatives and found Qdrant the easiest to build on, with the freedom to scale as it chose, so Webdox moved to [Qdrant Cloud](https://qdrant.tech/cloud/).

{{< quote
  text="Webdox works with contracts. They have to be available, and the information we serve has to be exact. Availability is our main driver."
  name="Marcelo Clavel"
  name_url="https://www.linkedin.com/in/marceloclavel/"
  role="Head of Infrastructure"
  company="Webdox"
  avatar="/img/customers/marcelo-clavel.png"
  logo="/img/customers-case-studies-logo/webdox.svg"
  featured="true" >}}

## Legal Whisper Is Built Around Vector Search

Legal Whisper, one of Webdox's products, began as a research assistant for Chilean lawyers. It answers lawyers' questions from Chilean legislation, regulation, and case law, and Webdox adopted vector search to query that body of law efficiently.

{{< quote
  text="Legal Whisper is mainly an AI product, and it's built around vector search. It combines semantic and lexical search with a language model to answer questions about Chilean legislation."
  name="Luis Tapia"
  name_url="https://www.linkedin.com/in/luis-alberto-tapia-araya-b48b65120/"
  role="Head of Engineering"
  company="Webdox"
  avatar="/img/customers/luis-tapia.png"
  logo="/img/customers-case-studies-logo/webdox.svg" >}}

Usage climbs quickly when Webdox invites its CLM customers to try it, and Marcelo Clavel, who leads the platform team, says Qdrant has absorbed the load.

## Outgrowing the First Setup

Webdox started its AI work on Pinecone. As usage grew, the team kept a very large number of vectors in one collection, and it reached the top of what its plan could serve. That left no room for more documents or new AI features, and the next plan up would have cost more.

## Testing the Alternatives

Luis evaluated vector search engines, testing how each scaled, how many machines it needed, and how many requests per second it handled.

Qdrant was the easiest to start building on. The documentation covered what the team needed, and Docker images let engineers test locally right away. Webdox could also run it on its own servers or on Qdrant Cloud and scale on its own terms.

{{< quote
  text="We needed a partner like Qdrant that could absorb this flow of data and scale at the same pace."
  name="Marcelo Clavel"
  name_url="https://www.linkedin.com/in/marceloclavel/"
  role="Head of Infrastructure"
  company="Webdox"
  avatar="/img/customers/marcelo-clavel.png"
  logo="/img/customers-case-studies-logo/webdox.svg" >}}

## Moving the Data Through Webdox's Own Pipeline

Webdox re-sent its documents through its own ingestion pipeline into Qdrant and dropped data it no longer needed. The team has since started using Qdrant's open-source [migration tool](https://qdrant.tech/documentation/migrate-to-qdrant/), which copies data directly from other engines, and Marcelo says it connects without problems.

## Private Networking and One Console for the Platform Team

Webdox holds other companies' contracts and is certified on ISO 27001, SOC 2, and ISO 42001. It runs on Google Cloud, and so do its Qdrant Cloud clusters, connected over Google's private network.

{{< quote
  text="For us, security and not going over the internet mattered. All of our clusters connect internally through Private Service Connect, and it's one of the security features we use most."
  name="Marcelo Clavel"
  name_url="https://www.linkedin.com/in/marceloclavel/"
  role="Head of Infrastructure"
  company="Webdox"
  avatar="/img/customers/marcelo-clavel.png"
  logo="/img/customers-case-studies-logo/webdox.svg" >}}

Cluster layout, cost, and security settings are managed in one place, the Qdrant Cloud console. When the team needs help, it talks to Qdrant engineers directly, which Marcelo says sped up adoption.

{{< quote
  text="From an administration and infrastructure standpoint, I'm very happy with Qdrant. It works quite well, and our developers are happy with it too."
  name="Marcelo Clavel"
  name_url="https://www.linkedin.com/in/marceloclavel/"
  role="Head of Infrastructure"
  company="Webdox"
  avatar="/img/customers/marcelo-clavel.png"
  logo="/img/customers-case-studies-logo/webdox.svg" >}}

## Precision for Legal Research, Speed for Contract Questions

Webdox's search use cases ask for different things, so the team tunes search for the person asking. Lawyers are used to waiting for an answer, so Legal Whisper gets as much precision as the system can give.

{{< quote
  text="Two laws can be very similar on two topics, and one word can change how the law is understood. In that case, Qdrant's precision is essential."
  name="Luis Tapia"
  name_url="https://www.linkedin.com/in/luis-alberto-tapia-araya-b48b65120/"
  role="Head of Engineering"
  company="Webdox"
  avatar="/img/customers/luis-tapia.png"
  logo="/img/customers-case-studies-logo/webdox.svg" >}}

Brain Companion answers questions about a single contract, where a business user wants speed more than precision. There Webdox may use [quantization](https://qdrant.tech/documentation/manage-data/quantization/) to make vectors smaller and responses faster, and Marcelo expects larger savings as more projects adopt it.

Across both, Webdox uses metadata [filters](https://qdrant.tech/documentation/search/filtering/) heavily to narrow each search. While Qdrant handles semantic retrieval, Webdox pairs it with a keyword engine and fuses the two result sets before ranking.

{{< quote
  text="Response time is not related to the vector search, because on our side that's fast. It's more on the LLM side."
  name="Luis Tapia"
  name_url="https://www.linkedin.com/in/luis-alberto-tapia-araya-b48b65120/"
  role="Head of Engineering"
  company="Webdox"
  avatar="/img/customers/luis-tapia.png"
  logo="/img/customers-case-studies-logo/webdox.svg" >}}

## Qdrant Lowers Risk as the AI Products Multiply

Marcelo selects vendors on availability, security, and scalability first, ahead of features and cost. Webdox's customers depend on reaching their contracts, so for him that order is risk management. He sums up what Qdrant gives Webdox as availability and low risk.

Vector search started with one product. Several projects use Qdrant now, and together they widen what Webdox offers. Legal Whisper took the company into a new market, legal research for lawyers. Inside the CLM, customers get more from contracts they already store: they can question a single document, ask how a contract has changed over time, or work with an agent that remembers the conversation. Each feature is another reason to run contracts on Webdox.

{{< quote
  text="We have a lot of uses for vectors. It's now in basically every part of the product."
  name="Luis Tapia"
  name_url="https://www.linkedin.com/in/luis-alberto-tapia-araya-b48b65120/"
  role="Head of Engineering"
  company="Webdox"
  avatar="/img/customers/luis-tapia.png"
  logo="/img/customers-case-studies-logo/webdox.svg" >}}

## What's Next: More AI Across the Contract Lifecycle

Webdox keeps adding AI features, and each one adds vectors.

{{< quote
  text="Every day we have a new feature, a new idea. We have something projected, and tomorrow we think of a new idea and the projections go very, very high."
  name="Luis Tapia"
  name_url="https://www.linkedin.com/in/luis-alberto-tapia-araya-b48b65120/"
  role="Head of Engineering"
  company="Webdox"
  avatar="/img/customers/luis-tapia.png"
  logo="/img/customers-case-studies-logo/webdox.svg" >}}

Webdox is confident it can handle that growth. With Qdrant, Luis says, the team can scale the way it needs to, and Marcelo says Qdrant will be Webdox's main engine for the projects ahead.

Next, data extracted from contracts becomes filterable metadata, and account-level summaries show every contract with a counterparty and how the relationship has changed.

Building AI on documents where a wrong answer has consequences? Start on [Qdrant Cloud](https://qdrant.tech/cloud/), or [talk to us](https://qdrant.tech/contact-us/) about private networking.
