```http
POST /collections/{collection_name}/points/query/batch
{
    "searches": [
        {
            "query": [0.2, 0.1, 0.9, 0.7],
            "limit": 3
        },
        {
            "query": 99999,
            "limit": 3
        }
    ],
    "on_error": "fail_query"
}
```
