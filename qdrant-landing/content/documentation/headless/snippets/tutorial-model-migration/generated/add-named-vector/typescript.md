```typescript
await client.createVectorName(COLLECTION, NEW_VECTOR, {
    dense: {
        size: 1024, // Size of the new embedding vectors
        distance: "Cosine", // Similarity function for the new model
    },
});
```
