```bash
# If ef_construct isn't set, it's derived from indexing_effort, which defaults to medium
BASE_EF=$(curl -s http://localhost:6333/collections/{collection_name} | \
  jq '.result.config.hnsw_config | .ef_construct // {"low": 64, "medium": 100, "high": 200, "xhigh": 400}[.indexing_effort // "medium"]')

curl -X PATCH http://localhost:6333/collections/{collection_name} \
  -H 'Content-Type: application/json' \
  --data-raw "{
    \"hnsw_config\": {
        \"ef_construct\": $((BASE_EF + 1))
    }
  }"
```
