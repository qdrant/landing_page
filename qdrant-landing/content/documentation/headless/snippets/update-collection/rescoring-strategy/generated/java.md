```java
import io.qdrant.client.grpc.Collections.RescoringStrategy;
import io.qdrant.client.grpc.Collections.UpdateCollection;

client
    .updateCollectionAsync(
        UpdateCollection.newBuilder()
            .setCollectionName("{collection_name}")
            .setRescoringStrategy(RescoringStrategy.RescoringAuto)
            .build())
    .get();
```
