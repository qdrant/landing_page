using Qdrant.Client;
using Serverless = Qdrant.Client.Grpc.Serverless;

public class Snippet
{
    public static async Task Run()
    {
        var client = new QdrantServerlessClient(host: "serverless.<region>.cloud.qdrant.io", apiKey: "<your-api-key>"); // @hide

        await client.CreateCollectionAsync(
            collectionName: "{collection_name}",
            config: new Serverless.CollectionConfig
            {
                SparseVectors =
                {
                    ["text"] = new Serverless.SparseVectorConfig { UseIdf = true },
                },
            }
        );
    }
}
