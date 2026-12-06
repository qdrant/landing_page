```csharp
using Qdrant.Client;
using Serverless = Qdrant.Client.Grpc.Serverless;

await client.CreateCollectionAsync(
    collectionName: "books",
    config: new Serverless.CollectionConfig
    {
        SparseVectors = { ["title-bm25"] = new Serverless.SparseVectorConfig { UseIdf = true } },
    }
);
```
