```csharp
await client.CreateCollectionAsync(
	collectionName: NEW_COLLECTION,
	vectorsConfig: new VectorParams { Size = 1024, Distance = Distance.Cosine }
);
```
