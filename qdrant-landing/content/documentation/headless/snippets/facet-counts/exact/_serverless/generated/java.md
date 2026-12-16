```java
import io.qdrant.client.QdrantServerlessClient;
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
