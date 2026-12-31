```java
CollectionInfo collectionInfo = client.getCollectionInfoAsync("{collection_name}").get();
long baseThreshold = collectionInfo.getConfig().getHnswConfig().getFullScanThreshold();
```
