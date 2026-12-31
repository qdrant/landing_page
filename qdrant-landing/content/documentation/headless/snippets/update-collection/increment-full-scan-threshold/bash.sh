# @block-start get-current-value
BASE_THRESHOLD=$(curl -s http://localhost:6333/collections/{collection_name} | \
  jq '.result.config.hnsw_config.full_scan_threshold')
# @block-end get-current-value

# @block-start update-collection
curl -X PATCH http://localhost:6333/collections/{collection_name} \
  -H 'Content-Type: application/json' \
  --data-raw "{
    \"hnsw_config\": {
        \"full_scan_threshold\": $((BASE_THRESHOLD + 1))
    }
  }"
# @block-end update-collection
