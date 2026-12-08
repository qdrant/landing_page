```csharp
using Qdrant.Client;

await client.DeleteVectorsAsync("{collection_name}", ["text", "image"], [0, 3, 100]);
```
