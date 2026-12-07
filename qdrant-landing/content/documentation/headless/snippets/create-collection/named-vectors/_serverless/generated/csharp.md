```csharp
using Qdrant.Client;
using Serverless = Qdrant.Client.Grpc.Serverless;

await client.CreateCollectionAsync(
    collectionName: "{collection_name}",
    config: new Serverless.CollectionConfig
    {
        DenseVectors =
        {
            ["image"] = new Serverless.DenseVectorConfig
            {
                Size = 4,
                Distance = Serverless.Distance.Dot,
            },
            ["text"] = new Serverless.DenseVectorConfig
            {
                Size = 5,
                Distance = Serverless.Distance.Cosine,
            },
        },
        SparseVectors =
        {
            ["text-sparse"] = new Serverless.SparseVectorConfig(),
        },
    }
);
```
