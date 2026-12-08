```java
import static io.qdrant.client.QueryFactory.nearest;
import static io.qdrant.client.WithPayloadSelectorFactory.enable;

import io.qdrant.client.QdrantServerlessClient;
import io.qdrant.client.grpc.Points.Document;
import io.qdrant.client.grpc.Points.QueryPoints;
import io.qdrant.client.grpc.Points.ScoredPoint;
import io.qdrant.client.grpc.serverless.ServerlessCollections.DenseVectorConfig;
import io.qdrant.client.grpc.serverless.ServerlessCollections.Distance;
import java.util.List;

String tenantId = "acme";

client
    .createCollectionAsync(
        "tenant-" + tenantId,
        DenseVectorConfig.newBuilder().setSize(384).setDistance(Distance.COSINE).build())
    .get();
```
