---
draft: false
title: "Move Your App or AI Engine Site from Chroma Cloud to Qdrant"
short_description: "Chroma Cloud goes read-only on December 7. Re-embed the text your app stores, or copy your vectors with the Qdrant migration tool."
description: "Chroma Cloud goes read-only on December 7. Move AI Engine sites from the plugin settings, or move your own app's search to Qdrant with the same rankings."
preview_image: /blog/chroma-cloud-migration/preview/social_preview.jpg
social_preview_image: /blog/chroma-cloud-migration/preview/social_preview.jpg
date: 2026-12-04T00:00:00.000Z
author: Meina Ghafouri
featured: false
tags:
  - chroma
  - chroma cloud
  - migration
  - ai engine
  - wordpress
---

Move your AI Engine site to Qdrant from the plugin's settings. For your own app, the text it already stores decides the route: re-embed it, or copy the vectors with the Qdrant migration tool.

## Moving Day for Chroma Cloud

Chroma Cloud goes read-only on December 7. On October 23, Chroma told every Chroma Cloud team to "move active workloads to another Chroma deployment or database" and to "begin exporting and validating any data you need to retain."

Chroma's [wind-down notice](https://www.trychroma.com/cloud-wind-down) sets the schedule for the hosted service; open-source Chroma remains available under Apache 2.0. From December 7, your app keeps reading its data, and every create, update, and delete stops. On December 22, Chroma Cloud stops serving reads. That's a short window for a team that also ships a product, and your users will expect search to find what it found last week.

If your WordPress site runs AI Engine, the next section walks through the move in the plugin. If your own app calls Chroma Cloud, [choose the route that fits your data](#choose-a-qdrant-route-that-fits-your-apps-data).

## Bring Your AI Engine Knowledge from Chroma Cloud to Qdrant in the Plugin Settings

[AI Engine](https://wordpress.org/plugins/ai-engine/) is the WordPress AI plugin by Jordy Meow, with more than 90,000 active installs on WordPress.org. It moves your knowledge to Qdrant from its own settings. AI Engine stores each knowledge entry's text in WordPress, so it re-embeds that text into Qdrant with the embedding model your site already uses. When you create a new knowledge environment, AI Engine marks Qdrant as its **Recommended cloud**.

1. Update the plugin. Chroma Cloud environments show a closing notice with a **Move this environment** button.
2. [Create a free Qdrant Cloud cluster](https://cloud.qdrant.io/signup?utm_source=qdrant-blog&utm_medium=blog&utm_campaign=chroma-cloud-migration) and copy its Cluster URL and an API key. AI Engine creates the collection on its first write.
3. In AI Engine, open **Settings → Knowledge**, select the Chroma Cloud environment, and click **Move this environment**.
4. Choose Qdrant as the destination, paste the API key and Cluster URL, and keep **Then use it everywhere** selected so your chatbots, sync, and search switch to Qdrant when the move finishes.
5. Click **Start**. AI Engine shows a progress bar as it counts the entries. You can stop and restart, and AI Engine picks up where it left off.

When the move finishes, AI Engine reports how many entries it copied and lists each entry that stayed behind, with the reason. Your Chroma Cloud environment stays as it was until you delete it.

Qdrant sponsors the AI Engine migration path, so every number in this section is Jordy's own. Jordy moved his site's knowledge base this way on November 16 and [published a step-by-step guide](https://meowapps.com/chroma-cloud-to-qdrant/). His knowledge base held 1,154 entries in English, French, and Japanese, about 1.5 million characters. On a free Qdrant Cloud cluster in Frankfurt, the move took 11 minutes and 34 seconds and cost about 5 cents in OpenAI embeddings. AI Engine copied 1,151 entries, every one that held text; the other three were empty drafts. For other sites, his guide estimates that re-embedding takes about one second per entry.

A test query returned the same answers from both databases, with scores matching to the third decimal. The same model embedding the same text produces the same vectors, so the move changes where your knowledge lives and keeps the ranking your visitors see.

## Choose a Qdrant Route That Fits Your App's Data

Before you plan your export, check whether your app still holds the text it embedded. If it does, your app can rebuild its whole index on Qdrant from its own data, and you can finish the move on your own schedule, even after December 22.

If your app keeps each document's text in a database, a CMS, or a file store, re-embed that text into Qdrant. If the vectors exist only in Chroma Cloud, copy them, with their metadata and documents, using the Qdrant migration tool.

Whether you re-embed the text you already store or copy your vectors with the migration tool, you get a Qdrant Cloud collection with the rankings Chroma gave you, and your dense vectors, sparse vectors, and metadata ready for Qdrant's hybrid queries and filters.

### Rebuild Your Index on Qdrant from the Text You Already Store

Your app already holds everything Qdrant needs: it embeds each document again with the same model and writes the result to Qdrant.

Re-embedding has a cost you can estimate up front: one embedding call per document, which your model provider bills, and run time that grows with the document count. Embed a sample of your corpus first and scale the result to your full document count, so the bill and the run time are numbers you know before you send the first full batch.

### Copy Your Vectors Straight from Chroma Cloud with the Qdrant Migration Tool

If the vectors exist only in Chroma Cloud, or re-embedding would cost more than copying, the [Qdrant migration tool](/documentation/migrate-to-qdrant/from-chroma/) reads each collection from Chroma and writes it to Qdrant. Each Chroma document becomes a Qdrant point: its embedding becomes the vector, its metadata becomes the payload, its text goes to a `document` payload field, and its original ID goes to `__id__`.

Run it once per collection, with your Chroma Cloud tenant, database, and API key:

```bash
docker run --net=host --rm -it registry.cloud.qdrant.io/library/qdrant-migration chroma \
    --chroma.url 'https://api.trychroma.com' \
    --chroma.tenant 'your-tenant-id' \
    --chroma.database 'your-database' \
    --chroma.collection 'your-collection' \
    --chroma.auth-type token \
    --chroma.token-header X-Chroma-Token \
    --chroma.token 'your-chroma-api-key' \
    --qdrant.url 'https://your-cluster.cloud.qdrant.io:6334' \
    --qdrant.api-key 'your-qdrant-api-key' \
    --qdrant.collection 'your-collection' \
    --qdrant.distance-metric cosine \
    --migration.batch-size 300
```

Set these for Chroma Cloud:

- **Batch size.** Chroma Cloud returns at most 300 records per request, so keep `--migration.batch-size` at 300 or lower.
- **Distance metric.** Set `--qdrant.distance-metric` to match your collection: `euclid` for Chroma's default `l2`, `cosine` for `cosine`, and `dot` for `ip`. The example command assumes a cosine collection.

If you run a hybrid retrieval pipeline on Chroma Cloud, the tutorial on [migrating hybrid search from Chroma Cloud](/documentation/tutorials-operations/chroma-hybrid-retrieval-migration/) walks you through the same move end to end. Dense vectors, indexed sparse vectors, and metadata filters carry over, and Qdrant Cloud Inference or FastEmbed takes over from Chroma's embedding functions with the same model.

This route reads from Chroma, so plan to finish before December 22. The read-only window that opens on December 7 helps here, because your Chroma data holds its final state. Run the migration after December 7 and you capture every collection as it stands: your Qdrant copy matches what your users saw on Chroma Cloud's last day of writes.

## Switch Your App to Qdrant with Rankings You Have Checked

Before you switch traffic, check the new cluster:

1. **Counts.** The number of points in each Qdrant collection matches the number of records you moved. AI Engine prints this count for you; for the migration tool, compare collection sizes on both sides.
2. **Rankings.** A handful of your real queries return the same top results from both databases. The [migration verification guide](/documentation/migration-guidance/) lists the checks in full.

Then point your app's client at the Qdrant Cluster URL and API key; AI Engine does this itself when **Then use it everywhere** is selected. Send new writes to Qdrant before December 7, so every entry your users add in the final days lands in Qdrant. As Chroma's notice recommends, remove or rotate your Chroma Cloud credentials once Qdrant serves every request. From then on, your users get the answers they got last week, plus every entry they added during the switch, served from your own Qdrant cluster.

## Start Free on Qdrant Cloud Before December 7

A free Qdrant Cloud cluster takes no credit card and is enough to run your migration and test it against real queries. [Create your Qdrant Cloud cluster](https://cloud.qdrant.io/signup?utm_source=qdrant-blog&utm_medium=blog&utm_campaign=chroma-cloud-migration) and take the route that fits your app.

The [Migrate to Qdrant guides](/documentation/migrate-to-qdrant/) cover every source the migration tool supports, with the same verification steps at the end.
