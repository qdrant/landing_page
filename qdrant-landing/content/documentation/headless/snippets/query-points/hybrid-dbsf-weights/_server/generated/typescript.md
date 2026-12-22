```typescript
client.query("{collection_name}", {
    prefetch: [
        // Prefetches here
    ],
    query: {
        dbsf: {
            weights: [0.7, 0.3],
        },
    },
    limit: 10,
});
```
