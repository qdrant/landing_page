```typescript
client.query("{collection_name}", {
    query: {
        indices: [1, 3, 5, 7],
        values: [0.1, 0.2, 0.3, 0.4],
    },
    using: "sparse",
    params: {
        max_sparse_dims: 128,
    },
});
```
