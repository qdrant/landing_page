using Qdrant.Client;
using Qdrant.Client.Grpc;

public class Snippet
{
	public static async Task Run()
	{
		var client = new QdrantServerlessClient(host: "serverless.<region>.cloud.qdrant.io", apiKey: "<your-api-key>"); // @hide

		await client.UpsertAsync(
			new()
			{
				CollectionName = "{collection_name}",
				Points =
				{
					new List<PointStruct>
					{
						new()
						{
							Id = 1,
							Vectors = new[] { 0.9f, 0.1f, 0.1f },
							Payload = { ["color"] = "red" },
						},
						new()
						{
							Id = 2,
							Vectors = new[] { 0.1f, 0.9f, 0.1f },
							Payload = { ["color"] = "green" },
						},
						new()
						{
							Id = 3,
							Vectors = new[] { 0.1f, 0.1f, 0.9f },
							Payload = { ["color"] = "blue" },
						},
					},
				},
				UpdateMode = UpdateMode.InsertOnly,
				Wait = true,
			}
		);
	}
}
