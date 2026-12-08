# type: ignore # error: Argument "query" to "Prefetch" has incompatible type "list[int]"; expected "list[float] | SparseVector | list[list[float]] | int | str | <13 more items> | None"  [arg-type] # @hide
from qdrant_client import models
from qdrant_client.serverless import QdrantServerless

client = QdrantServerless(url="https://serverless.<region>.cloud.qdrant.io", api_key="<your-api-key>")  # @hide

client.query_points(
    collection_name="{collection_name}",
    prefetch=models.Prefetch(
        query=[1, 23, 45, 67],  # <------------- small MRL vector
        using="mrl_small",
        limit=1000,
    ),
    query=[0.01, 0.299, 0.45, 0.67],  # <-- full vector
    using="full",
    limit=10,
)
