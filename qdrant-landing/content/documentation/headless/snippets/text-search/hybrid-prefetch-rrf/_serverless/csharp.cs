using Qdrant.Client;
using Qdrant.Client.Grpc;

public class Snippet
{
    public static async Task Run()
    {
        var client = new QdrantServerlessClient(host: "serverless.<region>.cloud.qdrant.io", apiKey: "<your-api-key>"); // @hide

        await client.QueryAsync(
            collectionName: "books",
            prefetch: new List<PrefetchQuery>
            {
                new()
                {
                    Using = "description-dense",
                    Query = new Document
                    {
                        Text = "time travel",
                        Model = "sentence-transformers/all-minilm-l6-v2",
                    },
                    ScoreThreshold = 0.5f,
                },
                new()
                {
                    Using = "title",
                    Query = new Query { Text = new TextQuery { Query = "time travel" } },
                },
            },
            query: Fusion.Rrf,
            payloadSelector: true,
            limit: 10
        );
    }
}
