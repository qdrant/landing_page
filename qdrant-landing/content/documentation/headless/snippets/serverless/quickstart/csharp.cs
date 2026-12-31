// @block-start connect
using Qdrant.Client;
using Qdrant.Client.Grpc;
using Serverless = Qdrant.Client.Grpc.Serverless;

public class Snippet
{
    public static async Task Run()
    {
        var client = new QdrantServerlessClient(
            host: "serverless.<region>.cloud.qdrant.io",
            apiKey: "<your-api-key>"
        );
        // @block-end connect

        // @block-start create-collection
        if (!await client.CollectionExistsAsync("menu"))
        {
            await client.CreateCollectionAsync(
                collectionName: "menu",
                config: new Serverless.CollectionConfig
                {
                    DenseVectors =
                    {
                        ["dense"] = new Serverless.DenseVectorConfig { Size = 384, Distance = Serverless.Distance.Cosine }
                    },
                    PayloadIndexes =
                    {
                        ["description"] = new Serverless.TextIndex
                        {
                            Tokenizer = Serverless.Tokenizer.Word,
                            Stopwords = new Serverless.StopwordsSet { Languages = { "english" } },
                            Scoring = new Serverless.TextScoringParams { Type = Serverless.TextScoringType.Bm25 }
                        }
                    }
                }
            );
        }
        // @block-end create-collection

        // @block-start ingest
        const string model = "sentence-transformers/all-minilm-l6-v2";

        var menu = new[]
        {
            new { Name = "Garden Salad", Description = "Crisp romaine, cherry tomatoes, cucumber, and lemon vinaigrette", Price = 9.0 },
            new { Name = "Falafel Wrap", Description = "Chickpea fritters with tahini, pickled turnip, and parsley", Price = 11.5 },
            new { Name = "Mushroom Risotto", Description = "Arborio rice slow-cooked with porcini and parmesan", Price = 16.0 },
            new { Name = "Roasted Cauliflower", Description = "Whole head charred with cumin, pomegranate, and herbs", Price = 13.0 },
            new { Name = "Caprese Salad", Description = "Buffalo mozzarella, basil, and heirloom tomatoes with olive oil", Price = 12.0 },
            new { Name = "Lentil Soup", Description = "Red lentils simmered with carrot, celery, and cumin", Price = 8.0 },
            new { Name = "Grilled Ribeye", Description = "Twelve-ounce cut finished with herb butter", Price = 32.0 },
            new { Name = "Clam Chowder", Description = "New England style, with potato, bacon, and thyme", Price = 12.0 },
            new { Name = "Roast Chicken", Description = "Half bird with lemon, garlic, and pan drippings", Price = 19.0 },
            new { Name = "Seared Salmon", Description = "Fillet with dill cream and charred lemon", Price = 24.0 },
            new { Name = "Tiramisu", Description = "Espresso-soaked ladyfingers layered with mascarpone", Price = 8.5 },
        };

        var points = menu.Select((item, idx) => new PointStruct
        {
            Id = (ulong)idx,
            Vectors = new Dictionary<string, Vector>
            {
                ["dense"] = new Document { Text = item.Description, Model = model }
            },
            Payload =
            {
                ["name"] = item.Name,
                ["description"] = item.Description,
                ["price"] = item.Price
            }
        }).ToList();

        await client.UpsertAsync("menu", points);
        // @block-end ingest

        // @block-start semantic-search
        var results = await client.QueryAsync(
            collectionName: "menu",
            query: new Document { Text = "vegetarian dishes", Model = model },
            usingVector: "dense",
            limit: 3,
            payloadSelector: true
        );

        foreach (var hit in results)
        {
            Console.WriteLine($"{hit.Payload["name"].StringValue} {hit.Score}");
        }
        // @block-end semantic-search

        // @block-start keyword-search
        results = await client.QueryAsync(
            collectionName: "menu",
            query: new TextQuery { Query = "tahini" },
            usingVector: "description",
            limit: 3,
            payloadSelector: true
        );

        foreach (var hit in results)
        {
            Console.WriteLine($"{hit.Payload["name"].StringValue} {hit.Score}");
        }
        // @block-end keyword-search

        // @block-start hybrid-search
        var query = "a vegetarian dish with tahini";

        results = await client.QueryAsync(
            collectionName: "menu",
            prefetch: new List<PrefetchQuery>
            {
                new()
                {
                    Query = new Document { Text = query, Model = model },
                    Using = "dense",
                    Limit = 10
                },
                new()
                {
                    Query = new TextQuery { Query = query },
                    Using = "description",
                    Limit = 10
                }
            },
            query: Fusion.Rrf,
            limit: 3,
            payloadSelector: true
        );

        foreach (var hit in results)
        {
            Console.WriteLine($"{hit.Payload["name"].StringValue} {hit.Score}");
        }
        // @block-end hybrid-search

        // @block-start delete-collection
        await client.DeleteCollectionAsync("menu");
        // @block-end delete-collection
    }
}
