```python
client.update_collection(
    collection_name="{collection_name}",
    hnsw_config=models.HnswConfigDiff(full_scan_threshold=base_threshold + 1),
)
```
