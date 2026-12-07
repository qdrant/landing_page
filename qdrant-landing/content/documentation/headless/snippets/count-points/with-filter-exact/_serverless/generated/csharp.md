```csharp
using Qdrant.Client;
using static Qdrant.Client.Grpc.Conditions;

await client.CountAsync(
	collectionName: "{collection_name}",
	filter: MatchKeyword("color", "red"),
	exact: true
);
```
