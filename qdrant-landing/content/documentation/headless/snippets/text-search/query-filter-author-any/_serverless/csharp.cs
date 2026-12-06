using Qdrant.Client;
using Qdrant.Client.Grpc;
using static Qdrant.Client.Grpc.Conditions;

public class Snippet
{
    public static async Task Run()
    {
        var client = new QdrantServerlessClient(host: "serverless.<region>.cloud.qdrant.io", apiKey: "<your-api-key>"); // @hide

        var anyFilter = new Filter
        {
            Should =
            {
                MatchKeyword("author", "Larry Niven"),
                MatchKeyword("author", "Jerry Pournelle"),
            },
        };

        await client.QueryAsync(
            collectionName: "books",
            query: new Document
            {
                Text = "space opera",
                Model = "sentence-transformers/all-minilm-l6-v2",
            },
            usingVector: "description-dense",
            filter: anyFilter,
            payloadSelector: true
        );
    }
}
