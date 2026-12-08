using Qdrant.Client;

public class Snippet
{
	public static async Task Run()
	{
		var client = new QdrantServerlessClient(host: "serverless.<region>.cloud.qdrant.io", apiKey: "<your-api-key>"); // @hide

		await client.QueryAsync(
		    collectionName: "{collection_name}",
		    query: new float[] { 0.12f, 0.34f, 0.56f, 0.78f }
		);
	}
}
