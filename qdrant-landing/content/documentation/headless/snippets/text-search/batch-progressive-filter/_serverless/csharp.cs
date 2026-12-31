using Qdrant.Client;
using Qdrant.Client.Grpc;
using static Qdrant.Client.Grpc.Conditions;

public class Snippet
{
    public static async Task Run()
    {
        var client = new QdrantServerlessClient(host: "serverless.<region>.cloud.qdrant.io", apiKey: "<your-api-key>"); // @hide

        var searchStrict = new QueryPoints
        {
            Query = new Document
            {
                Text = "time travel",
                Model = "sentence-transformers/all-minilm-l6-v2",
            },
            Using = "description-dense",
            WithPayload = true,
            Filter = MatchText("title", "time travel"),
        };

        var searchRelaxed = new QueryPoints
        {
            Query = new Document
            {
                Text = "time travel",
                Model = "sentence-transformers/all-minilm-l6-v2",
            },
            Using = "description-dense",
            WithPayload = true,
            Filter = MatchTextAny("title", "time travel"),
        };

        var searchVectorOnly = new QueryPoints
        {
            Query = new Document
            {
                Text = "time travel",
                Model = "sentence-transformers/all-minilm-l6-v2",
            },
            Using = "description-dense",
            WithPayload = true,
        };

        await client.QueryBatchAsync(
            collectionName: "books",
            queries: new List<QueryPoints> { searchStrict, searchRelaxed, searchVectorOnly }
        );
    }
}
