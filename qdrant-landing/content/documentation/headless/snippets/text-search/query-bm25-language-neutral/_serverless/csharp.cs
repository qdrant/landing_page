using Qdrant.Client;
using Qdrant.Client.Grpc;

public class Snippet
{
    public static async Task Run()
    {
        var client = new QdrantServerlessClient(host: "serverless.<region>.cloud.qdrant.io", apiKey: "<your-api-key>"); // @hide

        await client.QueryAsync(
            collectionName: "books",
            query: new Document
            {
                Text = "Mieville",
                Model = "qdrant/bm25",
                Options =
                {
                    ["stemmer"] = new Dictionary<string, Value> { ["type"] = "none" },
                    ["stopwords"] = new Dictionary<string, Value>(),
                    ["tokenizer"] = "multilingual",
                    ["ascii_folding"] = true,
                },
            },
            usingVector: "author-bm25",
            payloadSelector: true,
            limit: 10
        );
    }
}
