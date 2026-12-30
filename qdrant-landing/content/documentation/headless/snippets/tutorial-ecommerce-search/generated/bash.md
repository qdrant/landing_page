```bash
export QDRANT_URL="https://your-cluster-endpoint.cloud.qdrant.io"
export QDRANT_API_KEY="your-database-api-key"

uv run --python 3.12 --with qdrant-client==1.20.0 --with fastembed==0.8.0 desks.py --cloud

docker run -d --rm --name wands-demo -p 127.0.0.1:6333:6333 qdrant/qdrant:v1.20.2

uv run --python 3.12 --with qdrant-client==1.20.0 --with fastembed==0.8.0 desks.py

docker stop wands-demo
```
