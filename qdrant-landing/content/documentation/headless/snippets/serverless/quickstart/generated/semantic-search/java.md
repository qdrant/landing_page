```java
List<ScoredPoint> results =
    client
        .queryAsync(
            QueryPoints.newBuilder()
                .setCollectionName("menu")
                .setQuery(
                    nearest(Document.newBuilder().setText("vegetarian dishes").setModel(model).build()))
                .setUsing("dense")
                .setLimit(3)
                .setWithPayload(enable(true))
                .build())
        .get();

for (ScoredPoint hit : results) {
    System.out.println(hit.getPayloadMap().get("name").getStringValue() + " " + hit.getScore());
}
```
