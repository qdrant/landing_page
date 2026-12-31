using Qdrant.Client;
using Qdrant.Client.Grpc;

public class Snippet
{
	public static async Task Run()
	{
		var client = new QdrantServerlessClient(host: "serverless.<region>.cloud.qdrant.io", apiKey: "<your-api-key>"); // @hide

		await client.QueryAsync(
			collectionName: "{collection_name}",
			query: new (float, uint)[]
			{
				(0.1f, 1), (0.9f, 3), (0.3f, 5), (0.7f, 7),
				(0.2f, 9), (0.8f, 11), (0.4f, 13), (0.6f, 15)
			},
			usingVector: "text",
			searchParams: new SearchParams { MaxSparseDims = 4 },
			limit: 10
		);
	}
}
