```csharp
using Qdrant.Client;

await client.RetrieveAsync(
	collectionName: "{collection_name}",
	ids: [0, 3, 100]
);
```
