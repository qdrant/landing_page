```csharp
using Qdrant.Client;

await client.ScrollAsync("{collection_name}", limit: 15, orderBy: "timestamp");
```
