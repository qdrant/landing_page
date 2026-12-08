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
		            Prefetch =
		            {
		                new PrefetchQuery
		                {
		                    Query = new float[] { 1, 23, 45, 67 }, // <------ small MRL vector
		                    Using = "mrl_small",
		                    Limit = 1000,
		                },
		            },
		            Query = new float[] { 0.01f, 0.45f, 0.67f }, // <-- full dense vector
		            Using = "full",
		            Limit = 100,
		        },
		    },
		    query: new float[][]
		    {
		        [0.17f, 0.23f, 0.52f], // <─┐
		        [0.22f, 0.11f, 0.63f], // < ├─ multi-vector
		        [0.86f, 0.93f, 0.12f], // < ┘
		    },
		    usingVector: "colbert",
		    limit: 10
		);
	}
}
