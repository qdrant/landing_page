```csharp
using Qdrant.Client.Grpc;

await client.UpdateCollectionAsync(
	collectionName: "{collection_name}",
	hnswConfig: new HnswConfigDiff { IndexingAlgorithm = IndexingAlgorithm.Hnsw }
);
```
