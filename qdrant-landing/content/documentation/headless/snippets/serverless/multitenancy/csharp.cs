// @block-start create-tenant-collection
using Qdrant.Client;
using Qdrant.Client.Grpc;
using Serverless = Qdrant.Client.Grpc.Serverless;

public class Snippet
{
    public static async Task Run()
    {
        var client = new QdrantServerlessClient(host: "serverless.<region>.cloud.qdrant.io", apiKey: "<your-api-key>"); // @hide

        var tenantId = "acme";

        await client.CreateCollectionAsync(
            collectionName: $"tenant-{tenantId}",
            config: new Serverless.DenseVectorConfig { Size = 384, Distance = Serverless.Distance.Cosine }
        );
        // @block-end create-tenant-collection

        // @block-start query-tenant-collection
        var results = await client.QueryAsync(
            collectionName: $"tenant-{tenantId}",
            query: new Document { Text = "quarterly report", Model = "sentence-transformers/all-minilm-l6-v2" },
            limit: 10
        );
        // @block-end query-tenant-collection
    }
}
