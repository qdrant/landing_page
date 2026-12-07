using Qdrant.Client;
using Qdrant.Client.Grpc;

public class Snippet
{
	public static async Task Run()
	{
		var client = new QdrantServerlessClient(host: "serverless.<region>.cloud.qdrant.io", apiKey: "<your-api-key>"); // @hide

		await client.OverwritePayloadAsync(
		    collectionName: "{collection_name}",
		    payload: new Dictionary<string, Value> { { "property1", "string" }, { "property2", "string" } },
		    ids: new ulong[] { 0, 3, 10 }
		);
	}
}
