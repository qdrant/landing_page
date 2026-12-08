```csharp
using Qdrant.Client;
using Qdrant.Client.Grpc;

await client.QueryAsync(
    collectionName: "books",
    query: new TextQuery { Query = "time travel" },
    usingVector: "title",
    limit: 10
);
```
