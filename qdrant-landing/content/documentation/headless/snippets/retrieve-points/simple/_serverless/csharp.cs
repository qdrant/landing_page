using Qdrant.Client;

public class Snippet
{
	public static async Task Run()
	{
		var client = new QdrantServerlessClient(host: "serverless.<region>.cloud.qdrant.io", apiKey: "<your-api-key>"); // @hide

		await client.RetrieveAsync(
			collectionName: "{collection_name}",
			ids: [0, 30, 100],
			withPayload: false,
			withVectors: false
		);
	}
}
