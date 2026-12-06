```java
import io.qdrant.client.QdrantServerlessClient;
import io.qdrant.client.grpc.serverless.ServerlessCollections.CollectionConfig;
import io.qdrant.client.grpc.serverless.ServerlessCollections.DenseVectorConfig;
import io.qdrant.client.grpc.serverless.ServerlessCollections.Distance;

client
    .createCollectionAsync(
        "books",
        CollectionConfig.newBuilder()
            .putDenseVectors(
                "description-dense",
                DenseVectorConfig.newBuilder()
                    .setSize(384)
                    .setDistance(Distance.COSINE)
                    .build())
            .build())
    .get();
```
