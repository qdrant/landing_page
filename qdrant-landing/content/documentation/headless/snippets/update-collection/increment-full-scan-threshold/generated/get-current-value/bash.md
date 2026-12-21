```bash
BASE_THRESHOLD=$(curl -s http://localhost:6333/collections/{collection_name} | \
  jq '.result.config.hnsw_config.full_scan_threshold')
```
