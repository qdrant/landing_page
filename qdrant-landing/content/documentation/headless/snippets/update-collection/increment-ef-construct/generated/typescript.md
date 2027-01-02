```typescript
const collectionInfo = await client.getCollection("{collection_name}");
const hnswConfig = collectionInfo.config.hnsw_config;

// If ef_construct isn't set, it's derived from indexing_effort, which defaults to medium
const defaultEf = { low: 64, medium: 100, high: 200, xhigh: 400 };
const effort = hnswConfig.indexing_effort;
const baseEf =
  hnswConfig.ef_construct ?? defaultEf[typeof effort === "string" ? effort : "medium"];

await client.updateCollection("{collection_name}", {
  hnsw_config: {
    ef_construct: baseEf + 1,
  },
});
```
