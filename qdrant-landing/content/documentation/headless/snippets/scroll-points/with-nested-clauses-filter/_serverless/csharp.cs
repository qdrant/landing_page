using Qdrant.Client;
using Qdrant.Client.Grpc;
using static Qdrant.Client.Grpc.Conditions;

public class Snippet
{
	public static async Task Run()
	{
		var client = new QdrantServerlessClient(host: "serverless.<region>.cloud.qdrant.io", apiKey: "<your-api-key>"); // @hide

		await client.ScrollAsync(
			collectionName: "{collection_name}",
			filter: new Filter { MustNot = { MatchKeyword("city", "London") & MatchKeyword("color", "red") } }
		);
	}
}
