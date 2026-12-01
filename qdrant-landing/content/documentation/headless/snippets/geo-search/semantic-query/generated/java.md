```java
import static io.qdrant.client.ConditionFactory.geoRadius;
import static io.qdrant.client.QueryFactory.nearest;

import io.qdrant.client.QdrantClient;
import io.qdrant.client.QdrantGrpcClient;
import io.qdrant.client.grpc.Common.Filter;
import io.qdrant.client.grpc.Points.Document;
import io.qdrant.client.grpc.Points.QueryPoints;

var document =
    Document.newBuilder()
        .setText("quiet café to work from")
        .setModel("sentence-transformers/all-minilm-l6-v2")
        .build();

var filter =
    Filter.newBuilder()
        .addMust(
            geoRadius(
                "location", 52.520711, 13.403683, 1500.0f))
        .build();

var results =
    client
        .queryAsync(
            QueryPoints.newBuilder()
                .setCollectionName("venues")
                .setQuery(nearest(document))
                .setFilter(filter)
                .setLimit(5)
                .build())
        .get();
```
