using Qdrant.Client;
using Qdrant.Client.Grpc;

public class Snippet
{
	public static async Task Run()
	{
		var client = new QdrantClient("localhost", 6334); // @hide

		await client.QueryAsync(
			collectionName: "{collection_name}",
			query: new (float, uint)[] {(0.1f, 1), (0.2f, 3), (0.3f, 5), (0.4f, 7)},
			usingVector: "sparse",
			searchParams: new SearchParams { MaxSparseDims = 128 }
		);
	}
}
