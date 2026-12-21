using Qdrant.Client; // @hide
using Qdrant.Client.Grpc; // @hide

public class Snippet
{
	public static async Task Run()
	{
		var client = new QdrantClient("localhost", 6334); // @hide

		// @block-start get-current-value
		var collectionInfo = await client.GetCollectionInfoAsync("{collection_name}");
		var hnswConfig = collectionInfo.Config.HnswConfig;

		// If ef_construct isn't set, it's derived from indexing_effort, which defaults to medium
		var baseEf = hnswConfig.HasEfConstruct
			? hnswConfig.EfConstruct
			: hnswConfig.IndexingEffort switch
			{
				IndexingEffort.Low => 64UL,
				IndexingEffort.High => 200UL,
				IndexingEffort.Xhigh => 400UL,
				_ => 100UL,
			};
		// @block-end get-current-value

		// @block-start update-collection
		await client.UpdateCollectionAsync(
			collectionName: "{collection_name}",
			hnswConfig: new HnswConfigDiff { EfConstruct = baseEf + 1 }
		);
		// @block-end update-collection
	}
}
