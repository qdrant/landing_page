```java
String query = "a vegetarian dish with tahini";

results =
    client
        .queryAsync(
            QueryPoints.newBuilder()
                .setCollectionName("menu")
                .addPrefetch(
                    PrefetchQuery.newBuilder()
                        .setQuery(
                            nearest(Document.newBuilder().setText(query).setModel(model).build()))
                        .setUsing("dense")
                        .setLimit(10)
                        .build())
                .addPrefetch(
                    PrefetchQuery.newBuilder()
                        .setQuery(text(query))
                        .setUsing("description")
                        .setLimit(10)
                        .build())
                .setQuery(fusion(Fusion.RRF))
                .setLimit(3)
                .setWithPayload(enable(true))
                .build())
        .get();

for (ScoredPoint hit : results) {
    System.out.println(hit.getPayloadMap().get("name").getStringValue() + " " + hit.getScore());
}
```
