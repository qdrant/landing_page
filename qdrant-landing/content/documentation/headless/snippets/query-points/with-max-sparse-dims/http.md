```http
POST /collections/{collection_name}/points/query
{
    "query": {
        "indices": [1, 3, 5, 7, 9, 11, 13, 15],
        "values": [0.1, 0.9, 0.3, 0.7, 0.2, 0.8, 0.4, 0.6]
    },
    "using": "text",
    "params": {
        "max_sparse_dims": 4
    },
    "limit": 10
}
```
