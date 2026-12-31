using Qdrant.Client;
using Qdrant.Client.Grpc;

public class Snippet
{
	public static async Task Run()
	{
		var client = new QdrantServerlessClient(host: "serverless.<region>.cloud.qdrant.io", apiKey: "<your-api-key>"); // @hide

		using (RequestHeaders.Use("cohere-api-key", "<YOUR_COHERE_API_KEY>"))
		    await client.QueryAsync(
		        collectionName: "{collection_name}",
		        query: new Document()
		        {
		            Model = "cohere/embed-v4.0",
		            Text = "a green square",
		            Options = { ["output_dimension"] = 512 },
		        }
		    );
	}
}
