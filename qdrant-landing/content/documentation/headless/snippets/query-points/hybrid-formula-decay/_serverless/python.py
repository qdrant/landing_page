from qdrant_client import models
from qdrant_client.serverless import QdrantServerless

client = QdrantServerless(url="https://serverless.<region>.cloud.qdrant.io", api_key="<your-api-key>")  # @hide

client.query_points(
    collection_name="{collection_name}",
    prefetch=models.Prefetch(
        prefetch=[
            models.Prefetch(
                query=models.TextQuery(text="time travel"),
                using="title",
                limit=100,
            ),
            models.Prefetch(
                query=[0.01, 0.45, 0.67],  # <-- dense vector
                using="dense",
                limit=100,
            ),
        ],
        query=models.RrfQuery(rrf=models.Rrf()),
        limit=100,
    ),
    query=models.FormulaQuery(
        formula=models.SumExpression(
            sum=[
                "$score",  # the fused score from the RRF prefetch
                models.MultExpression(mult=[
                    0.1,  # caps decay contribution; un-weighted decay [0, 1] would otherwise crowd out small RRF scores
                    models.ExpDecayExpression(
                        exp_decay=models.DecayParamsExpression(
                            x=models.DatetimeKeyExpression(datetime_key="published_at"),
                            target=models.DatetimeExpression(datetime="YYYY-MM-DDT00:00:00Z"),
                            scale=86400 * 180,  # 180 days in seconds
                            midpoint=0.5,
                        )
                    ),
                ]),
            ]
        )
    ),
    limit=10,
)
