```csharp
using Qdrant.Client;
using Qdrant.Client.Grpc;

await client.QueryAsync(
  collectionName: "{collection_name}",
  prefetch: new List<PrefetchQuery>
  {
    // 2+ prefetches here
  },
  query: new Rrf
  {
    Weights = { 3.0f, 1.0f },
  }
);
```
