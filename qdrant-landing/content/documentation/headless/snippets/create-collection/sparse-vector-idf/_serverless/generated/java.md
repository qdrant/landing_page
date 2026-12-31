```java
import io.qdrant.client.QdrantServerlessClient;
import io.qdrant.client.grpc.serverless.ServerlessCollections.CollectionConfig;
import io.qdrant.client.grpc.serverless.ServerlessCollections.SparseVectorConfig;

client
    .createCollectionAsync(
        "{collection_name}",
        CollectionConfig.newBuilder()
            .putSparseVectors("text", SparseVectorConfig.newBuilder().setUseIdf(true).build())
            .build())
    .get();
```
