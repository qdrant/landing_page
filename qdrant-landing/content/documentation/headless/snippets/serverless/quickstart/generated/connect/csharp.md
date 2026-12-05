```csharp
using Qdrant.Client;
using Qdrant.Client.Grpc;
using Serverless = Qdrant.Client.Grpc.Serverless;

var client = new QdrantServerlessClient(
    host: "serverless.<region>.cloud.qdrant.io",
    apiKey: "<your-api-key>"
);
```
