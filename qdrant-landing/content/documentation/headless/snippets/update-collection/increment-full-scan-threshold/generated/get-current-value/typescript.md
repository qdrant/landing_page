```typescript
const collectionInfo = await client.getCollection("{collection_name}");
const baseThreshold = collectionInfo.config.hnsw_config.full_scan_threshold;
```
