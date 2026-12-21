```java
import io.qdrant.client.grpc.Collections.CollectionInfo;
import io.qdrant.client.grpc.Collections.HnswConfigDiff;
import io.qdrant.client.grpc.Collections.IndexingEffort;
import io.qdrant.client.grpc.Collections.UpdateCollection;
import java.util.Map;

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

client
    .updateCollectionAsync(
        UpdateCollection.newBuilder()
            .setCollectionName("{collection_name}")
            .setHnswConfig(
                HnswConfigDiff.newBuilder()
                    .setEfConstruct(baseEf + 1)
                    .build())
            .build())
    .get();
```
