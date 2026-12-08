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
                DenseVectors =
                {
                    ["description-dense"] = new Serverless.DenseVectorConfig
                    {
                        Size = 384,
                        Distance = Serverless.Distance.Cosine,
                    },
                },
                PayloadIndexes =
                {
                    ["title"] = new Serverless.TextIndex
                    {
                        Tokenizer = Serverless.Tokenizer.Word,
                        PhraseMatching = true,
                        Scoring = new Serverless.TextScoringParams
                        {
                            Type = Serverless.TextScoringType.Bm25,
                        },
                    },
                    ["author"] = new Serverless.KeywordIndex(),
                },
            }
        );
    }
}
