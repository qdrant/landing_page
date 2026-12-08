using Qdrant.Client;
using Qdrant.Client.Grpc;

public class Snippet
{
	public static async Task Run()
	{
		var client = new QdrantServerlessClient(host: "serverless.<region>.cloud.qdrant.io", apiKey: "<your-api-key>"); // @hide

		await client.UpsertAsync(
		    collectionName: "{collection_name}",
		    points: new List<PointStruct>
		    {
		        new()
		        {
		            Id = 1,
		            Vectors = new float[][]
		            {
		                [-0.013f, 0.020f, -0.007f, -0.111f],
		                [-0.030f, -0.055f, 0.001f, 0.072f],
		                [-0.041f, 0.014f, -0.032f, -0.062f],
		            },
		        },
		    }
		);
	}
}
