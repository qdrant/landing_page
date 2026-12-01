```java
results =
    client
        .queryAsync(
            QueryPoints.newBuilder()
                .setCollectionName("menu")
                .setQuery(text("tahini"))
                .setUsing("description")
                .setLimit(3)
                .setWithPayload(enable(true))
                .build())
        .get();

for (ScoredPoint hit : results) {
    System.out.println(hit.getPayloadMap().get("name").getStringValue() + " " + hit.getScore());
}
```
