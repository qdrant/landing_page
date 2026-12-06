```java
import io.qdrant.client.QdrantServerlessClient;
import io.qdrant.client.grpc.serverless.ServerlessCollections.CollectionConfig;
import io.qdrant.client.grpc.serverless.ServerlessCollections.SparseVectorConfig;

client
    .createCollectionAsync(
        "books",
        CollectionConfig.newBuilder()
            .putSparseVectors(
                "title-bm25", SparseVectorConfig.newBuilder().setUseIdf(true).build())
            .build())
    .get();
```
