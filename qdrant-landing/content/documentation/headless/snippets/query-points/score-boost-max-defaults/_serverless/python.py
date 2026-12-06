from qdrant_client import models
from qdrant_client.serverless import QdrantServerless

client = QdrantServerless(url="https://serverless.<region>.cloud.qdrant.io", api_key="<your-api-key>")  # @hide

best_match = client.query_points(
    collection_name="{collection_name}",
    prefetch=[
        models.Prefetch(query=[0.1, 0.45, 0.67], using="title", limit=50),
        models.Prefetch(query=[0.1, 0.45, 0.67], using="summary", limit=50),
    ],
    query=models.FormulaQuery(
        formula=models.MaxExpression(max=["$score[0]", "$score[1]"]),
        # used when a point is missing from the second prefetch
        defaults={"$score[1]": -1e30}
    )
)
