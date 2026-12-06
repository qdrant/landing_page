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
                Text = "村上春樹",
                Model = "qdrant/bm25",
                Options = { ["tokenizer"] = "multilingual" },
            },
            usingVector: "author-bm25",
            payloadSelector: true,
            limit: 10
        );
    }
}
