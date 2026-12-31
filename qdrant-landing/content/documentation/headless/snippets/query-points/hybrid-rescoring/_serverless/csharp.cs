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
		            Query = new float[] { 1, 23, 45, 67 }, // <------------- small MRL vector
		            Using = "mrl_small",
		            Limit = 1000,
		        },
		    },
		    query: new float[] { 0.01f, 0.299f, 0.45f, 0.67f }, // <-- full vector
		    usingVector: "full",
		    limit: 10
		);
	}
}
