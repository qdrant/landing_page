using Qdrant.Client;
using Qdrant.Client.Grpc;

public class Snippet
{
	public static async Task Run()
	{
		var client = new QdrantServerlessClient(host: "serverless.<region>.cloud.qdrant.io", apiKey: "<your-api-key>"); // @hide

		using (RequestHeaders.Use("openai-api-key", "<YOUR_OPENAI_API_KEY>"))
		    await client.QueryAsync(
		        collectionName: "{collection_name}",
		        prefetch:
		        [
		            new()
		            {
		                Query = new Document()
		                {
		                    Model = "openai/text-embedding-3-small",
		                    Text = "How to bake cookies?",
		                    Options = { ["mrl"] = 64 },
		                },
		                Using = "small",
		                Limit = 1000,
		            },
		        ],
		        query: new Document()
		        {
		            Model = "openai/text-embedding-3-small",
		            Text = "How to bake cookies?",
		        },
		        usingVector: "large",
		        limit: 10
		    );
	}
}
