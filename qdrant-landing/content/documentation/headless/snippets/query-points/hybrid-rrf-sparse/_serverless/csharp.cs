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
		        new()
		        {
		            Query = new (float, uint)[] { (0.22f, 1), (0.8f, 42) },
		            Using = "sparse",
		            Limit = 20,
		        },
		        new()
		        {
		            Query = new float[] { 0.01f, 0.45f, 0.67f },
		            Using = "dense",
		            Limit = 20,
		        },
		    },
		    query: new Rrf(),
		    limit: 10
		);
	}
}
