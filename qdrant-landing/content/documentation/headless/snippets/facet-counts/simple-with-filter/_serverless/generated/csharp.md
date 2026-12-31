```csharp
using Qdrant.Client;
using static Qdrant.Client.Grpc.Conditions;

await client.FacetAsync(
    "{collection_name}",
    key: "size",
    filter: MatchKeyword("color", "red")
);
```
