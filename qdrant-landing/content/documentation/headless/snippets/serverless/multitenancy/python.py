# @block-start create-tenant-collection
from qdrant_client.models import Document
from qdrant_client.serverless import QdrantServerless
from qdrant_client.serverless.models import DenseVectorConfig, Distance

client = QdrantServerless(url="https://serverless.<region>.cloud.qdrant.io", api_key="<your-api-key>")  # @hide

tenant_id = "acme"

client.create_collection(
    f"tenant-{tenant_id}",
    dense_vectors=DenseVectorConfig(size=384, distance=Distance.COSINE),
)
# @block-end create-tenant-collection

# @block-start query-tenant-collection
results = client.query_points(
    f"tenant-{tenant_id}",
    query=Document(text="quarterly report", model="sentence-transformers/all-minilm-l6-v2"),
    limit=10,
).points
# @block-end query-tenant-collection
