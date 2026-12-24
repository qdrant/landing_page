```typescript
const collectionInfo = await client.getCollection("{collection_name}");
const baseThreshold = collectionInfo.config.hnsw_config.full_scan_threshold;

await client.updateCollection("{collection_name}", {
  hnsw_config: {
    full_scan_threshold: baseThreshold + 1,
  },
});
```
