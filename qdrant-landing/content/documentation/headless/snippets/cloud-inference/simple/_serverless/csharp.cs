using Qdrant.Client;
using Qdrant.Client.Grpc;

public class Snippet
{
	public static async Task Run()
	{
		var client = new QdrantServerlessClient(host: "serverless.<region>.cloud.qdrant.io", apiKey: "<your-api-key>"); // @hide

		await client.UpsertAsync(
		    collectionName: "<your-collection>",
		    points: new List<PointStruct>
		    {
		        new()
		        {
		            Id = 1,
		            Vectors = new Document
		            {
		                Text = "Recipe for baking chocolate chip cookies",
		                Model = "<the-model-to-use>",
		            },
		            Payload =
		            {
		                ["topic"] = "cooking",
		                ["type"] = "dessert",
		            },
		        },
		    }
		);

		var points = await client.QueryAsync(
		    collectionName: "<your-collection>",
		    query: new Document
		    {
		        Text = "How to bake cookies?",
		        Model = "<the-model-to-use>",
		    }
		);

		foreach (var point in points)
		{
			Console.WriteLine(point);
		}
	}
}
