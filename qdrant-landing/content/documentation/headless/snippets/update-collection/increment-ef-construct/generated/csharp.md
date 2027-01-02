```csharp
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

await client.UpdateCollectionAsync(
	collectionName: "{collection_name}",
	hnswConfig: new HnswConfigDiff { EfConstruct = baseEf + 1 }
);
```
