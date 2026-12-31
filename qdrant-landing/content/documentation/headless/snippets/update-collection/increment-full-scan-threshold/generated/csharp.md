```csharp
var collectionInfo = await client.GetCollectionInfoAsync("{collection_name}");
var baseThreshold = collectionInfo.Config.HnswConfig.FullScanThreshold;

await client.UpdateCollectionAsync(
	collectionName: "{collection_name}",
	hnswConfig: new HnswConfigDiff { FullScanThreshold = baseThreshold + 1 }
);
```
