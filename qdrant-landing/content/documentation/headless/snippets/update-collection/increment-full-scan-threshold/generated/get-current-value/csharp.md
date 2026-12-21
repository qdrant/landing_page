```csharp
var collectionInfo = await client.GetCollectionInfoAsync("{collection_name}");
var baseThreshold = collectionInfo.Config.HnswConfig.FullScanThreshold;
```
