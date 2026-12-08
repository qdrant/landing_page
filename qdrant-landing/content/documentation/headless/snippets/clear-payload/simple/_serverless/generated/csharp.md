```csharp
using Qdrant.Client;

await client.ClearPayloadAsync(collectionName: "{collection_name}", ids: [0, 3, 100]);
```
