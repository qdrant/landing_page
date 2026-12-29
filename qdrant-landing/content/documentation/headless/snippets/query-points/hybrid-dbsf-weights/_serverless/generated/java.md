```java
import static io.qdrant.client.QueryFactory.dbsf;

import io.qdrant.client.QdrantServerlessClient;
import io.qdrant.client.grpc.Points.Dbsf;
import io.qdrant.client.grpc.Points.QueryPoints;
import java.util.List;

client
    .queryAsync(
        QueryPoints.newBuilder()
            .setCollectionName("{collection_name}")
            // .addPrefetch(...) <┐
            // .addPrefetch(...) <┴─ 2+ prefetches here
            .setQuery(dbsf(Dbsf.newBuilder().addAllWeights(List.of(0.7f, 0.3f)).build()))
            .setLimit(10)
            .build())
    .get();
```
