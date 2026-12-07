using Qdrant.Client;

public class Snippet
{
	public static async Task Run()
	{
		var client = new QdrantServerlessClient(host: "serverless.<region>.cloud.qdrant.io", apiKey: "<your-api-key>"); // @hide

		await client.DeletePayloadAsync(
		    collectionName: "{collection_name}",
		    keys: ["color", "price"],
		    ids: new ulong[] { 0, 3, 100 }
		);
	}
}
