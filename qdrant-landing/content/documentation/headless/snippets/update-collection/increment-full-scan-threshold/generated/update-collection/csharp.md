```csharp
await client.UpdateCollectionAsync(
	collectionName: "{collection_name}",
	hnswConfig: new HnswConfigDiff { FullScanThreshold = baseThreshold + 1 }
);
```
