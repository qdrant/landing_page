```typescript
await client.updateCollection("{collection_name}", {
  hnsw_config: {
    indexing_effort: "high",
  },
});
```
