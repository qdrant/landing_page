```typescript
const documents = [
  "Qdrant is a vector search engine.",
  "AssetFeed embeddings turn text into dense vectors.",
];

const data = await assetfeedEmbed(documents, "document");

await client.upsert("{collection_name}", {
  points: data.map((item) => ({
    id: item.index,
    vector: item.embedding,
    payload: { text: documents[item.index] },
  })),
});
```
