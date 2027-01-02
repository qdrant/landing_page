```http
POST /collections/{collection_name}/points/query
{
    "prefetch": [
        // Prefetches here
    ],
    "query": {
        "dbsf": {
            "weights": [0.7, 0.3]
        }
    },
    "limit": 10
}
```
