```csharp
using Qdrant.Client;
using Qdrant.Client.Grpc;
using Serverless = Qdrant.Client.Grpc.Serverless;

var tenantId = "acme";

await client.CreateCollectionAsync(
    collectionName: $"tenant-{tenantId}",
    config: new Serverless.DenseVectorConfig { Size = 384, Distance = Serverless.Distance.Cosine }
);

var results = await client.QueryAsync(
    collectionName: $"tenant-{tenantId}",
    query: new Document { Text = "quarterly report", Model = "sentence-transformers/all-minilm-l6-v2" },
    limit: 10
);
```
