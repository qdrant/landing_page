```bash
BASE_THRESHOLD=$(curl -s http://localhost:6333/collections/{collection_name} | \
  jq '.result.config.hnsw_config.full_scan_threshold')

curl -X PATCH http://localhost:6333/collections/{collection_name} \
  -H 'Content-Type: application/json' \
  --data-raw "{
    \"hnsw_config\": {
        \"full_scan_threshold\": $((BASE_THRESHOLD + 1))
    }
  }"
```
