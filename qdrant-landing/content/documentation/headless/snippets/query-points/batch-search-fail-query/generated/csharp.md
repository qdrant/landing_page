```csharp
using Qdrant.Client;
using Qdrant.Client.Grpc;

var queries = new List<QueryPoints>
{
    new()
    {
        CollectionName = "{collection_name}",
        Query = new float[] { 0.2f, 0.1f, 0.9f, 0.7f },
        Limit = 3
    },
    new()
    {
        CollectionName = "{collection_name}",
        Query = 99999UL,
        Limit = 3
    }
};

await client.QueryBatchAsync(
    collectionName: "{collection_name}",
    queries: queries,
    onError: BatchErrorMode.FailQuery
);
```
