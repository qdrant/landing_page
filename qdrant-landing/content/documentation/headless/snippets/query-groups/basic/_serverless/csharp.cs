using Qdrant.Client;

public class Snippet
{
	public static async Task Run()
	{
		var client = new QdrantServerlessClient(host: "serverless.<region>.cloud.qdrant.io", apiKey: "<your-api-key>"); // @hide

		await client.QueryGroupsAsync(
		    collectionName: "{collection_name}",
		    query: new float[] { 0.2f, 0.1f, 0.9f, 0.7f },
		    groupBy: "document_id",
		    limit: 4,
		    groupSize: 2
		);
	}
}
