```go
client.UpdateCollection(context.Background(), &qdrant.UpdateCollection{
	CollectionName: "{collection_name}",
	HnswConfig: &qdrant.HnswConfigDiff{
		FullScanThreshold: qdrant.PtrOf(baseThreshold + 1),
	},
})
```
