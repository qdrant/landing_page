```csharp
using Qdrant.Client;

await client.DeleteAsync(collectionName: "{collection_name}", ids: (ulong[])[0, 3, 100]);
```
