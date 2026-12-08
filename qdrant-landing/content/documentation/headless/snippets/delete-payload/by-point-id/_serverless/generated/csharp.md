```csharp
using Qdrant.Client;

await client.DeletePayloadAsync(
    collectionName: "{collection_name}",
    keys: ["color", "price"],
    ids: [0, 3, 100]
);
```
