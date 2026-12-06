using Qdrant.Client;
using Qdrant.Client.Grpc;

public class Snippet
{
	public static async Task Run()
	{
		var client = new QdrantServerlessClient(host: "serverless.<region>.cloud.qdrant.io", apiKey: "<your-api-key>"); // @hide

		await client.QueryAsync(
		  collectionName: "{collection_name}",
		  prefetch: new List <PrefetchQuery> {
		    new() {
		      Prefetch = {
		          new List <PrefetchQuery> {
		            new() {
		              Query = new float[] { 1, 23, 45, 67 }, // <------------- small byte vector
		                Using = "mrl_byte",
		                Limit = 1000
		            },
		          }
		        },
		        Query = new float[] {0.01f, 0.45f, 0.67f}, // <-- dense vector
		        Using = "full",
		        Limit = 100
		    }
		  },
		  query: new float[][] {
		    [0.1f, 0.2f], // <─┐
		    [0.2f, 0.1f], // < ├─ multi-vector
		    [0.8f, 0.9f]  // < ┘
		  },
		  usingVector: "colbert",
		  limit: 10
		);
	}
}
