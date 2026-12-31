```java
client
    .updateCollectionAsync(
        UpdateCollection.newBuilder()
            .setCollectionName("{collection_name}")
            .setHnswConfig(
                HnswConfigDiff.newBuilder()
                    .setFullScanThreshold(baseThreshold + 1)
                    .build())
            .build())
    .get();
```
