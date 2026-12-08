using Qdrant.Client;
using Qdrant.Client.Grpc;

public class Snippet
{
	public static async Task Run()
	{
		var client = new QdrantServerlessClient(host: "serverless.<region>.cloud.qdrant.io", apiKey: "<your-api-key>"); // @hide

		await client.QueryAsync(
		    collectionName: "{collection_name}",
		    query: new Document() { Model = "<the-model-to-use>", Text = "My Query Text" }
		);
	}
}
