using Qdrant.Client;
using static Qdrant.Client.Grpc.Conditions;

public class Snippet
{
	public static async Task Run()
	{
		var client = new QdrantServerlessClient(host: "serverless.<region>.cloud.qdrant.io", apiKey: "<your-api-key>"); // @hide

		await client.ScrollAsync(
			collectionName: "{collection_name}",
			filter: Range("country.cities[].population", new Qdrant.Client.Grpc.Range { Gte = 9.0 })
		);
	}
}
