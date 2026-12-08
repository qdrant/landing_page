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
		        query: new Document()
		        {
		            Model = "openai/text-embedding-3-large",
		            Text = "How to bake cookies?",
		            Options = { ["dimensions"] = 512 },
		        }
		    );
	}
}
