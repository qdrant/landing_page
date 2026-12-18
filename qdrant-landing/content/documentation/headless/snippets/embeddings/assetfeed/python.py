# @block-start setup
import os

import requests
from openai import OpenAI
from qdrant_client import QdrantClient, models

assetfeed_client = OpenAI(
    api_key=os.environ["ASSETFEED_API_KEY"],
    base_url="https://api.assetfeed.com/api/v1/models",
)
client = QdrantClient(url="http://localhost:6333")

client.create_collection(
    collection_name="{collection_name}",
    vectors_config=models.VectorParams(size=1024, distance=models.Distance.COSINE),
)
# @block-end setup

# @block-start embed-documents
documents = [
    "Qdrant is a vector search engine.",
    "AssetFeed embeddings turn text into dense vectors.",
]

response = assetfeed_client.embeddings.create(
    model="assetfeed/assetfeed-embed-v1",
    input=documents,
    encoding_format="float",
    extra_body={"input_type": "document"},
)

client.upsert(
    collection_name="{collection_name}",
    points=[
        models.PointStruct(
            id=item.index,
            vector=item.embedding,
            payload={"text": documents[item.index]},
        )
        for item in response.data
    ],
)
# @block-end embed-documents

# @block-start embed-queries
query_vector = (
    assetfeed_client.embeddings.create(
        model="assetfeed/assetfeed-embed-v1",
        input="What is Qdrant?",
        encoding_format="float",
        extra_body={"input_type": "query"},
    )
    .data[0]
    .embedding
)

hits = client.query_points(
    collection_name="{collection_name}",
    query=query_vector,
    limit=3,
).points
# @block-end embed-queries

# @block-start rerank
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
# @block-end rerank
