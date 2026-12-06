using Qdrant.Client;
using static Qdrant.Client.Grpc.Conditions;

public class Snippet
{
	public static async Task Run()
	{
		var client = new QdrantServerlessClient(host: "serverless.<region>.cloud.qdrant.io", apiKey: "<your-api-key>"); // @hide

		// | operator combines two conditions in an OR disjunction(should)
		await client.ScrollAsync(
			collectionName: "{collection_name}",
			filter: MatchKeyword("city", "London") | MatchKeyword("color", "red")
		);
	}
}
