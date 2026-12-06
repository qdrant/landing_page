```csharp
using Qdrant.Client;
using Serverless = Qdrant.Client.Grpc.Serverless;

await client.CreateCollectionAsync(
    collectionName: "books",
    config: new Serverless.CollectionConfig
    {
        DenseVectors =
        {
            ["description-dense"] = new Serverless.DenseVectorConfig
            {
                Size = 384,
                Distance = Serverless.Distance.Cosine,
            },
        },
        PayloadIndexes =
        {
            ["title"] = new Serverless.TextIndex
            {
                Tokenizer = Serverless.Tokenizer.Word,
                Scoring = new Serverless.TextScoringParams
                {
                    Type = Serverless.TextScoringType.Bm25,
                },
            },
        },
    }
);
```
