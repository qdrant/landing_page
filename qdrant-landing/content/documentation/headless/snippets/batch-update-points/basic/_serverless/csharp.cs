using Qdrant.Client;
using Qdrant.Client.Grpc;

public class Snippet
{
	public static async Task Run()
	{
		var client = new QdrantServerlessClient(host: "serverless.<region>.cloud.qdrant.io", apiKey: "<your-api-key>"); // @hide

		await client.UpdateBatchAsync(
			collectionName: "{collection_name}",
			operations: new List<PointsUpdateOperation>
			{
				new()
				{
					Upsert = new()
					{
						Points =
						{
							new PointStruct { Id = 1, Vectors = new[] { 1.0f, 2.0f, 3.0f, 4.0f } },
						},
					},
				},
				new()
				{
					UpdateVectors = new()
					{
						Points =
						{
							new PointVectors { Id = 1, Vectors = new[] { 1.0f, 2.0f, 3.0f, 4.0f } },
						},
					},
				},
				new()
				{
					DeleteVectors = new()
					{
						PointsSelector = 1,
						Vectors = new VectorsSelector { Names = { "" } },
					},
				},
				new()
				{
					OverwritePayload = new()
					{
						PointsSelector = 1,
						Payload = { ["test_payload"] = 1 },
					},
				},
				new()
				{
					SetPayload = new()
					{
						PointsSelector = 1,
						Payload = { ["test_payload_2"] = 2, ["test_payload_3"] = 3 },
					},
				},
				new()
				{
					DeletePayload = new()
					{
						PointsSelector = 1,
						Keys = { "test_payload_2" },
					},
				},
				new() { ClearPayload = new() { Points = 1 } },
				new() { DeletePoints = new() { Points = 1 } },
			}
		);
	}
}
