using Qdrant.Client;
using Qdrant.Client.Grpc;

public class Snippet
{
    public static async Task Run()
    {
        var client = new QdrantServerlessClient(host: "serverless.<region>.cloud.qdrant.io", apiKey: "<your-api-key>"); // @hide

        await client.UpsertAsync(
            collectionName: "books",
            wait: true,
            points: new List<PointStruct>
            {
                new()
                {
                    Id = 1,
                    Vectors = new Dictionary<string, Vector>
                    {
                        ["title-bm25"] = new Document
                        {
                            Text = "The Time Machine",
                            Model = "qdrant/bm25",
                            Options = { ["avg_len"] = 5.0 },
                        },
                    },
                    Payload =
                    {
                        ["title"] = "The Time Machine",
                        ["author"] = "H.G. Wells",
                        ["isbn"] = "9780553213515",
                    },
                },
            }
        );
    }
}
