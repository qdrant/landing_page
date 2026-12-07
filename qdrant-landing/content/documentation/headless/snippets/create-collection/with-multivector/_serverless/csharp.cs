using Qdrant.Client;
using Serverless = Qdrant.Client.Grpc.Serverless;

public class Snippet
{
    public static async Task Run()
    {
        var client = new QdrantServerlessClient(host: "serverless.<region>.cloud.qdrant.io", apiKey: "<your-api-key>"); // @hide

        await client.CreateCollectionAsync(
            collectionName: "{collection_name}",
            config: new Serverless.DenseVectorConfig
            {
                Size = 128,
                Distance = Serverless.Distance.Cosine,
                Multivector = true,
            }
        );
    }
}
