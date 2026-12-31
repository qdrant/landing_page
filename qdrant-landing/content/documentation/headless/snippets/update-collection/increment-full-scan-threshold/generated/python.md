```python
base_threshold = client.get_collection(
    collection_name="{collection_name}"
).config.hnsw_config.full_scan_threshold

client.update_collection(
    collection_name="{collection_name}",
    hnsw_config=models.HnswConfigDiff(full_scan_threshold=base_threshold + 1),
)
```
