```java
import io.qdrant.client.QdrantClient;
import io.qdrant.client.QdrantGrpcClient;
import io.qdrant.client.grpc.Points.FacetCounts;

client
    .facetAsync(
        FacetCounts.newBuilder()
            .setCollectionName("{collection_name}")
            .setKey("size")
            .setExact(true)
            .build())
    .get();
```
