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
		            Query = new float[] { 0.01f, 0.45f, 0.67f, 0.53f }, // <-- dense vector
		            Limit = 100,
		        },
		    },
		    query: new float[][]
		    {
		        [0.1f, 0.2f, 0.32f], // <─┐
		        [0.2f, 0.1f, 0.52f], // < ├─ multi-vector
		        [0.8f, 0.9f, 0.93f], // < ┘
		    },
		    usingVector: "colbert",
		    limit: 10
		);
	}
}
