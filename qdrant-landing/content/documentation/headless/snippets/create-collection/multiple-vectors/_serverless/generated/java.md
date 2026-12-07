```java
import io.qdrant.client.QdrantServerlessClient;
import io.qdrant.client.grpc.serverless.ServerlessCollections.CollectionConfig;
import io.qdrant.client.grpc.serverless.ServerlessCollections.DenseVectorConfig;
import io.qdrant.client.grpc.serverless.ServerlessCollections.Distance;

client
    .createCollectionAsync(
        "{collection_name}",
        CollectionConfig.newBuilder()
            .putDenseVectors(
                "image",
                DenseVectorConfig.newBuilder()
                    .setSize(4)
                    .setDistance(Distance.DOT)
                    .build())
            .putDenseVectors(
                "text",
                DenseVectorConfig.newBuilder()
                    .setSize(8)
                    .setDistance(Distance.COSINE)
                    .build())
            .build())
    .get();
```
