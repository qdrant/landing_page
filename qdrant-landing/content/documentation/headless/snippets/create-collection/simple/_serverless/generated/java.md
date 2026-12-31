```java
import io.qdrant.client.QdrantServerlessClient;
import io.qdrant.client.grpc.serverless.ServerlessCollections.DenseVectorConfig;
import io.qdrant.client.grpc.serverless.ServerlessCollections.Distance;

client
    .createCollectionAsync(
        "{collection_name}",
        DenseVectorConfig.newBuilder()
            .setSize(100)
            .setDistance(Distance.COSINE)
            .build())
    .get();
```
