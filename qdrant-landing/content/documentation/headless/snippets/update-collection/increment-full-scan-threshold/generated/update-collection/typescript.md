```typescript
await client.updateCollection("{collection_name}", {
  hnsw_config: {
    full_scan_threshold: baseThreshold + 1,
  },
});
```
