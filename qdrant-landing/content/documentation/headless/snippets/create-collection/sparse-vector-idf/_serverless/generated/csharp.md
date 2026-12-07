```csharp
using Qdrant.Client;
using Serverless = Qdrant.Client.Grpc.Serverless;

await client.CreateCollectionAsync(
    collectionName: "{collection_name}",
    config: new Serverless.CollectionConfig
    {
        SparseVectors =
        {
            ["text"] = new Serverless.SparseVectorConfig { UseIdf = true },
        },
    }
);
```
