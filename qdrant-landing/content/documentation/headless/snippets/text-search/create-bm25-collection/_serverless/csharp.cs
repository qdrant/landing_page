using Qdrant.Client;
using Serverless = Qdrant.Client.Grpc.Serverless;

public class Snippet
{
    public static async Task Run()
    {
        var client = new QdrantServerlessClient(host: "serverless.<region>.cloud.qdrant.io", apiKey: "<your-api-key>"); // @hide

        await client.CreateCollectionAsync(
            collectionName: "books",
            config: new Serverless.CollectionConfig
            {
                SparseVectors = { ["title-bm25"] = new Serverless.SparseVectorConfig { UseIdf = true } },
            }
        );
    }
}
