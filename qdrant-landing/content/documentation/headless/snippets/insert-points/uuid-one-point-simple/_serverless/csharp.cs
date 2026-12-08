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
					Id = Guid.Parse("5c56c793-69f3-4fbf-87e6-c4bf54c28c26"),
					Vectors = new[] { 0.9f, 0.1f, 0.1f },
					Payload = { ["color"] = "red" }
				}
			}
		);
	}
}
