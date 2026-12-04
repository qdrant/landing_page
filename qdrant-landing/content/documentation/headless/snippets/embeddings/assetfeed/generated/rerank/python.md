```python
rerank_response = requests.post(
    "https://api.assetfeed.com/api/v1/models/rerank",
    headers={"Authorization": f"Bearer {os.environ['ASSETFEED_API_KEY']}"},
    json={
        "model": "assetfeed/assetfeed-rerank-v1",
        "query": "What is Qdrant?",
        "documents": [hit.payload["text"] for hit in hits],
        "top_n": 2,
    },
    timeout=30,
)
rerank_response.raise_for_status()

for result in rerank_response.json()["results"]:
    print(hits[result["index"]].payload["text"], result["relevance_score"])
```
