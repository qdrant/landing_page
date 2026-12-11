```typescript
const queryData = await assetfeedEmbed("What is Qdrant?", "query");

const { points: hits } = await client.query("{collection_name}", {
  query: queryData[0].embedding,
  limit: 3,
  with_payload: true,
});
```
