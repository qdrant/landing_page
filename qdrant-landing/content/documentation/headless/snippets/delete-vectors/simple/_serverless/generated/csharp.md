```csharp
using Qdrant.Client;
using Qdrant.Client.Grpc;

await client.DeleteVectorsAsync("{collection_name}", ["text", "image"], [0, 3, 10]);
```
