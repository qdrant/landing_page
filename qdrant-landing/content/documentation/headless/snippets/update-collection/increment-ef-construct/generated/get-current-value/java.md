```java
CollectionInfo collectionInfo = client.getCollectionInfoAsync("{collection_name}").get();
HnswConfigDiff hnswConfig = collectionInfo.getConfig().getHnswConfig();

// If ef_construct isn't set, it's derived from indexing_effort, which defaults to medium
Map<IndexingEffort, Long> defaultEf = Map.of(
    IndexingEffort.IndexingEffortLow, 64L,
    IndexingEffort.IndexingEffortMedium, 100L,
    IndexingEffort.IndexingEffortHigh, 200L,
    IndexingEffort.IndexingEffortXHigh, 400L);
long baseEf = hnswConfig.hasEfConstruct()
    ? hnswConfig.getEfConstruct()
    : defaultEf.getOrDefault(hnswConfig.getIndexingEffort(), 100L);
```
