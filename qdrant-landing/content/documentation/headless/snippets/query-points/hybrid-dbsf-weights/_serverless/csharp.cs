using Qdrant.Client;
using Qdrant.Client.Grpc;

public class Snippet
{
	public static async Task Run()
	{
		var client = new QdrantServerlessClient(host: "serverless.<region>.cloud.qdrant.io", apiKey: "<your-api-key>"); // @hide

		await client.QueryAsync(
		  collectionName: "{collection_name}",
		  prefetch: new List<PrefetchQuery>
		  {
		    // 2+ prefetches here
		  },
		  query: new Dbsf
		  {
		    Weights = { 0.7f, 0.3f },
		  },
		  limit: 10
		);
	}
}
