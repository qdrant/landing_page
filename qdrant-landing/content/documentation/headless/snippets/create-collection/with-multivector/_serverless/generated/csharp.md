```csharp
using Qdrant.Client;
using Serverless = Qdrant.Client.Grpc.Serverless;

await client.CreateCollectionAsync(
    collectionName: "{collection_name}",
    config: new Serverless.DenseVectorConfig
    {
        Size = 128,
        Distance = Serverless.Distance.Cosine,
        Multivector = true,
    }
);
```
