using Qdrant.Client;
using Qdrant.Client.Grpc;

public class Snippet
{
	public static async Task Run()
	{
		var client = new QdrantServerlessClient(host: "serverless.<region>.cloud.qdrant.io", apiKey: "<your-api-key>"); // @hide
		await client.DeleteVectorsAsync("{collection_name}", ["text", "image"], [0, 3, 10]);
	}
}
