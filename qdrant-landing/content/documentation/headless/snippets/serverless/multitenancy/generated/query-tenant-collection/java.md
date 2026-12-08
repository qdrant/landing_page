```java
List<ScoredPoint> results =
    client
        .queryAsync(
            QueryPoints.newBuilder()
                .setCollectionName("tenant-" + tenantId)
                .setQuery(
                    nearest(
                        Document.newBuilder()
                            .setText("quarterly report")
                            .setModel("sentence-transformers/all-minilm-l6-v2")
                            .build()))
                .setLimit(10)
                .setWithPayload(enable(true))
                .build())
        .get();
```
