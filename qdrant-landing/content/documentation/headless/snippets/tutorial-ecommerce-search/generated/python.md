```python
#!/usr/bin/env -S uv run --script
#
# /// script
# requires-python = ">=3.12"
# dependencies = ["qdrant-client==1.20.0", "fastembed==0.8.0", "pandas==2.3.3", "huggingface-hub==1.33.0", "httpx==0.28.1", "pyarrow>=17", "numpy>=2", "ipython>=8"]
# ///

# Query blocks mirror the companion ecommerce-search notebook.
import atexit
import asyncio
import hashlib
import platform
import shutil
import socket
import subprocess
import tarfile
import tempfile
from pathlib import Path
import httpx
from qdrant_client import AsyncQdrantClient, models
import io
from typing import NotRequired, TypedDict
import pandas as pd  # type: ignore[import-untyped]
from fastembed import TextEmbedding
from huggingface_hub import snapshot_download
import math
import numpy as np
import pyarrow.parquet as pq  # type: ignore[import-untyped]

async def main() -> None:

    from qdrant_client import models

    # Inputs: client, ids, vectors (a NumPy array), and payloads (a list of dicts).
    await client.create_collection(
        "wands_pickup",
        vectors_config=models.VectorParams(size=384, distance=models.Distance.COSINE),
    )
    for field, schema in [
        ("in_stock", models.PayloadSchemaType.BOOL),
        ("free_returns", models.PayloadSchemaType.BOOL),
        ("pickup_location", models.PayloadSchemaType.GEO),
    ]:
        await client.create_payload_index("wands_pickup", field, schema)

    client.upload_collection(
        "wands_pickup", vectors=vectors, ids=ids, payload=payloads, wait=True
    )

    SHOPPER_LOCATION = models.GeoPoint(lat=52.2297, lon=21.0122)
    CANDIDATE_LIMIT = len(products)
    TOP_K = 5
    EXACT = models.SearchParams(exact=True)

    baseline = (
        await client.query_points(
            collection_name=COLLECTION,
            query=query_vector,
            search_params=EXACT,
            limit=CANDIDATE_LIMIT,
            with_payload=True,
        )
    ).points
    semantic_scores = {point.id: point.score for point in baseline}
    print(show_hits(baseline[:TOP_K]))
    for point in baseline[:2]:
        assert point.payload is not None
        print(name_of(point), "| WANDS:", label_by_id[point.id])
        print(point.payload["product_description"], "\n")

    from qdrant_client import models

    # Inputs: client (an AsyncQdrantClient) and query_vector (the embedded query).
    COLLECTION = "wands_pickup"
    SHOPPER_LOCATION = models.GeoPoint(lat=52.2297, lon=21.0122)
    MAX_DISTANCE_M = 15_000.0
    TOP_K = 5
    EXACT = models.SearchParams(exact=True)
    CANDIDATE_LIMIT = (await client.count(COLLECTION)).count

    def make_eligibility_filter(origin: models.GeoPoint) -> models.Filter:
        return models.Filter(
            must=[
                models.FieldCondition(
                    key="in_stock", match=models.MatchValue(value=True)
                ),
                models.FieldCondition(
                    key="pickup_location",
                    geo_radius=models.GeoRadius(center=origin, radius=MAX_DISTANCE_M),
                ),
            ]
        )

    eligibility_filter = make_eligibility_filter(SHOPPER_LOCATION)
    filtered = (
        await client.query_points(
            collection_name=COLLECTION,
            query=query_vector,
            query_filter=eligibility_filter,
            search_params=EXACT,
            limit=CANDIDATE_LIMIT,
            with_payload=True,
        )
    ).points
    for point in filtered[:TOP_K]:
        print(f"{point.score:.3f}  {(point.payload or {})['product_name']}")
    print(f"Eligible candidates: {len(filtered)} of {CANDIDATE_LIMIT}")

    from qdrant_client import models

    # Inputs: client and query_vector, plus COLLECTION, SHOPPER_LOCATION, TOP_K, EXACT,
    # CANDIDATE_LIMIT, and make_eligibility_filter() from the Step 2 snippet.
    RETURNS_WEIGHT = 0.08
    returns_condition = models.FieldCondition(
        key="free_returns", match=models.MatchValue(value=True)
    )
    returns_bonus = models.MultExpression(mult=[RETURNS_WEIGHT, returns_condition])

    returns_boost = (
        await client.query_points(
            collection_name=COLLECTION,
            prefetch=models.Prefetch(
                query=query_vector,
                filter=make_eligibility_filter(SHOPPER_LOCATION),
                params=EXACT,
                limit=CANDIDATE_LIMIT,
            ),
            query=models.FormulaQuery(
                formula=models.SumExpression(sum=["$score", returns_bonus])
            ),
            limit=TOP_K,
            with_payload=True,
        )
    ).points
    for point in returns_boost:
        print(f"{point.score:.3f}  {(point.payload or {})['product_name']}")

    GEO_WEIGHT = 0.15
    DISTANCE_SCALE_M = 5_000.0

    proximity = models.GaussDecayExpression(
        gauss_decay=models.DecayParamsExpression(
            x=models.GeoDistance(
                geo_distance=models.GeoDistanceParams(
                    origin=SHOPPER_LOCATION, to="pickup_location"
                )
            ),
            target=0.0,
            scale=DISTANCE_SCALE_M,
            midpoint=0.5,
        )
    )
    proximity_boost = (
        await client.query_points(
            collection_name=COLLECTION,
            prefetch=models.Prefetch(
                query=query_vector,
                filter=eligibility_filter,
                params=EXACT,
                limit=CANDIDATE_LIMIT,
            ),
            query=models.FormulaQuery(
                formula=models.SumExpression(
                    sum=[
                        "$score",
                        models.MultExpression(mult=[GEO_WEIGHT, proximity]),
                    ]
                )
            ),
            limit=TOP_K,
            with_payload=True,
        )
    ).points
    print(show_hits(proximity_boost))

    from qdrant_client import models

    # Inputs: client and query_vector, plus COLLECTION, SHOPPER_LOCATION, TOP_K, EXACT,
    # CANDIDATE_LIMIT, and make_eligibility_filter() from the Step 2 snippet.
    RETURNS_WEIGHT = 0.08
    GEO_WEIGHT = 0.15
    DISTANCE_SCALE_M = 5_000.0

    returns_condition = models.FieldCondition(
        key="free_returns", match=models.MatchValue(value=True)
    )

    def make_proximity(origin: models.GeoPoint) -> models.GaussDecayExpression:
        return models.GaussDecayExpression(
            gauss_decay=models.DecayParamsExpression(
                x=models.GeoDistance(
                    geo_distance=models.GeoDistanceParams(
                        origin=origin, to="pickup_location"
                    )
                ),
                target=0.0,
                scale=DISTANCE_SCALE_M,
                midpoint=0.5,
            )
        )

    async def rank_products(
        origin: models.GeoPoint = SHOPPER_LOCATION,
        returns_weight: float = RETURNS_WEIGHT,
        geo_weight: float = GEO_WEIGHT,
        candidate_limit: int = CANDIDATE_LIMIT,
        limit: int = TOP_K,
    ) -> list[models.ScoredPoint]:
        response = await client.query_points(
            collection_name=COLLECTION,
            prefetch=models.Prefetch(
                query=query_vector,
                filter=make_eligibility_filter(origin),
                params=EXACT,
                limit=candidate_limit,
            ),
            query=models.FormulaQuery(
                formula=models.SumExpression(
                    sum=[
                        "$score",
                        models.MultExpression(mult=[returns_weight, returns_condition]),
                        models.MultExpression(
                            mult=[geo_weight, make_proximity(origin)]
                        ),
                    ]
                )
            ),
            limit=limit,
            with_payload=True,
        )
        return response.points

    combined = await rank_products()
    for point in combined:
        print(f"{point.score:.3f}  {(point.payload or {})['product_name']}")

    def explain_scores(
        points: list[models.ScoredPoint],
        origin: models.GeoPoint = SHOPPER_LOCATION,
        returns_weight: float = RETURNS_WEIGHT,
        geo_weight: float = GEO_WEIGHT,
    ) -> pd.DataFrame:
        rows = []
        for point in points:
            payload = point.payload or {}
            distance = distance_m(origin, payload["pickup_location"])
            geo_bonus = geo_weight * math.exp(
                math.log(0.5) * (distance / DISTANCE_SCALE_M) ** 2
            )
            returns_bonus = returns_weight * float(payload["free_returns"])
            reconstructed = semantic_scores[point.id] + returns_bonus + geo_bonus
            assert math.isclose(reconstructed, point.score, abs_tol=2e-5)
            rows.append(
                {
                    "id": point.id,
                    "product_name": str(payload["product_name"])[:60],
                    "label": label_by_id[point.id],
                    "semantic": semantic_scores[point.id],
                    "distance_km": distance / 1000,
                    "returns_bonus": returns_bonus,
                    "geo_bonus": geo_bonus,
                    "final_score": point.score,
                }
            )
        return pd.DataFrame(rows).round(4)

    print(explain_scores(combined))
    comparison = pd.DataFrame(
        {
            "rank": range(1, TOP_K + 1),
            "semantic + eligibility": [name_of(p) for p in filtered[:TOP_K]],
            "returns bonus": [name_of(p) for p in returns_boost],
            "geo bonus": [name_of(p) for p in proximity_boost],
            "combined": [name_of(p) for p in combined],
        }
    )
    print(comparison)

    without_bonuses = await rank_products(
        returns_weight=0.0, geo_weight=0.0, limit=CANDIDATE_LIMIT
    )
    expected_scores = {point.id: point.score for point in filtered}
    assert {point.id for point in without_bonuses} == set(expected_scores)
    for point in without_bonuses:
        assert math.isclose(point.score, expected_scores[point.id], abs_tol=1e-6)
    assert all(
        first.score >= second.score
        for first, second in zip(without_bonuses, without_bonuses[1:])
    )
    for point in await rank_products(limit=CANDIDATE_LIMIT):
        payload = point.payload or {}
        assert payload["in_stock"] is True
        assert (
            distance_m(SHOPPER_LOCATION, payload["pickup_location"]) <= MAX_DISTANCE_M
        )
        assert isinstance(point.id, int) and point.id % 37 != 0
    empty_filter = models.Filter(
        must=[
            models.FieldCondition(
                key="pickup_location",
                geo_radius=models.GeoRadius(center=SHOPPER_LOCATION, radius=1.0),
            )
        ]
    )
    empty = (
        await client.query_points(
            collection_name=COLLECTION,
            prefetch=models.Prefetch(
                query=query_vector, filter=empty_filter, limit=CANDIDATE_LIMIT
            ),
            query=models.FormulaQuery(
                formula=models.SumExpression(sum=["$score", returns_bonus])
            ),
            limit=TOP_K,
        )
    ).points
    assert empty == []
    print(
        "Passed: zero bonuses, eligibility, missing coordinates, score arithmetic, and empty result"
    )

    overweighted = await rank_products(geo_weight=5.0)
    print(explain_scores(overweighted, geo_weight=5.0))
    assert overweighted[0].payload is not None
    print("Winner's description:", overweighted[0].payload["product_description"])

    # Inputs: rank_products() from the Step 4 snippet and CANDIDATE_LIMIT from Step 2.
    def title(point: models.ScoredPoint) -> str:
        return str((point.payload or {})["product_name"])

    narrow = await rank_products(candidate_limit=3, limit=3)
    wide = await rank_products(candidate_limit=CANDIDATE_LIMIT, limit=3)
    for rank, (small, large) in enumerate(zip(narrow, wide, strict=True), start=1):
        print(f"{rank}. prefetch 3: {title(small)} | prefetch {CANDIDATE_LIMIT}: {title(large)}")
    omitted = [title(p) for p in wide if p.id not in {candidate.id for candidate in narrow}]
    print("Promoted products the narrow retrieval missed:", omitted)
    if not omitted:
        print("Both candidate budgets returned the same top results for this request.")

    # Inputs: client, query_vector, and COLLECTION, SHOPPER_LOCATION, TOP_K, EXACT,
    # and make_eligibility_filter() from the Step 2 snippet.
    approximate = (
        await client.query_points(
            collection_name=COLLECTION,
            query=query_vector,
            query_filter=make_eligibility_filter(SHOPPER_LOCATION),
            limit=TOP_K,
        )
    ).points
    exact_top = (
        await client.query_points(
            collection_name=COLLECTION,
            query=query_vector,
            query_filter=make_eligibility_filter(SHOPPER_LOCATION),
            search_params=EXACT,
            limit=TOP_K,
        )
    ).points
    shared_ids = {point.id for point in approximate} & {point.id for point in exact_top}
    print(f"Recall@{TOP_K} against exact search under the same filter: {len(shared_ids) / TOP_K:.2f}")

    # Inputs: label_by_id (product ID to WANDS label), filtered (all eligible offers from
    # the Step 2 snippet), combined (the top five from the Step 4 snippet), and TOP_K.
    GRADE = {"Exact": 2, "Partial": 1, "Irrelevant": 0}

    def dcg(grades: list[int]) -> float:
        return sum(
            (2**grade - 1) / math.log2(rank + 2) for rank, grade in enumerate(grades)
        )

    eligible_grades = sorted(
        (GRADE[label_by_id[point.id]] for point in filtered), reverse=True
    )
    ideal_dcg = dcg(eligible_grades[:TOP_K])
    audit_rows = []
    for policy, hits in [
        ("semantic + eligibility", filtered[:TOP_K]),
        ("combined", combined),
    ]:
        grades = [GRADE[label_by_id[point.id]] for point in hits]
        audit_rows.append(
            {
                "policy": policy,
                "NDCG@5 (eligible judged pool)": dcg(grades) / ideal_dcg
                if ideal_dcg
                else None,
                "labels in rank order": [label_by_id[point.id] for point in hits],
            }
        )
    print(pd.DataFrame(audit_rows).round(4))

    NEW_ORIGIN = models.GeoPoint(lat=52.310, lon=21.040)
    moved = await rank_products(origin=NEW_ORIGIN)
    if not moved:
        print("No eligible products near this shopper. Try another origin or radius.")
    else:
        print(explain_scores(moved, origin=NEW_ORIGIN))
        print("Original winner:", name_of(combined[0]))
        print("New-origin winner:", name_of(moved[0]))
        if [p.id for p in moved] == [p.id for p in combined]:
            print("The ranking is unchanged; inspect the distance contributions.")

    trial_returns_weight = 0.05
    trial_geo_weight = 0.10
    trial = await rank_products(
        returns_weight=trial_returns_weight,
        geo_weight=trial_geo_weight,
    )
    print(
        explain_scores(
            trial,
            returns_weight=trial_returns_weight,
            geo_weight=trial_geo_weight,
        )
    )

    # Inputs: client, amazon_vectors (a NumPy array of 384-dimensional vectors), and
    # amazon_payloads (one dict per vector).
    import asyncio
    from qdrant_client import models

    AMAZON_COLLECTION = "amazon_pickup"
    if await client.collection_exists(AMAZON_COLLECTION):
        await client.delete_collection(AMAZON_COLLECTION)
    await client.create_collection(
        collection_name=AMAZON_COLLECTION,
        vectors_config=models.VectorParams(
            size=amazon_vectors.shape[1], distance=models.Distance.COSINE
        ),
    )
    for field, schema in [
        ("in_stock", models.PayloadSchemaType.BOOL),
        ("pickup_location", models.PayloadSchemaType.GEO),
    ]:
        await client.create_payload_index(
            AMAZON_COLLECTION, field, field_schema=schema, wait=True
        )

    client.upload_collection(
        collection_name=AMAZON_COLLECTION,
        ids=list(range(len(amazon_payloads))),
        vectors=amazon_vectors,
        payload=amazon_payloads,
        batch_size=256,
        wait=True,
    )
    while (
        await client.get_collection(AMAZON_COLLECTION)
    ).status != models.CollectionStatus.GREEN:
        await asyncio.sleep(1)
    info = await client.get_collection(AMAZON_COLLECTION)
    print(
        f"Indexed {info.points_count} points; indexed payload fields: {sorted(info.payload_schema)}"
    )

    AMAZON_QUERY = "waterproof hiking jacket for men"
    amazon_query_vector = next(iter(amazon_encoder.query_embed(AMAZON_QUERY))).tolist()

    FAR_AWAY = models.GeoPoint(lat=50.0647, lon=19.9450)
    rows = []
    for label, origin, radius in [
        ("Warsaw center, 2 km", SHOPPER_LOCATION, 2_000.0),
        ("Warsaw center, 15 km", SHOPPER_LOCATION, 15_000.0),
        ("Warsaw center, 60 km", SHOPPER_LOCATION, 60_000.0),
        ("Krakow, 15 km", FAR_AWAY, 15_000.0),
    ]:
        in_circle = models.Filter(
            must=[
                models.FieldCondition(
                    key="in_stock", match=models.MatchValue(value=True)
                ),
                models.FieldCondition(
                    key="pickup_location",
                    geo_radius=models.GeoRadius(center=origin, radius=radius),
                ),
            ]
        )
        count = (
            await client.count(AMAZON_COLLECTION, count_filter=in_circle, exact=True)
        ).count
        rows.append({"filter": label, "eligible_products": count})
    print(pd.DataFrame(rows))

    amazon_filter = make_eligibility_filter(SHOPPER_LOCATION)
    approximate = (
        await client.query_points(
            collection_name=AMAZON_COLLECTION,
            query=amazon_query_vector,
            query_filter=amazon_filter,
            limit=10,
            with_payload=True,
        )
    ).points
    exact = (
        await client.query_points(
            collection_name=AMAZON_COLLECTION,
            query=amazon_query_vector,
            query_filter=amazon_filter,
            search_params=EXACT,
            limit=10,
        )
    ).points
    overlap = len({p.id for p in approximate} & {p.id for p in exact})
    print(f"Filtered HNSW vs exact top-10 overlap: {overlap}/10")
    print(
        pd.DataFrame(
            {
                "title": [
                    str((p.payload or {})["title"])[:70] for p in approximate[:5]
                ],
                "similarity": [p.score for p in approximate[:5]],
                "pop_norm": [(p.payload or {})["pop_norm"] for p in approximate[:5]],
                "distance_km": [
                    distance_m(SHOPPER_LOCATION, (p.payload or {})["pickup_location"])
                    / 1000
                    for p in approximate[:5]
                ],
            }
        ).round(4)
    )

    import pandas as pd
    from qdrant_client import models

    # Inputs: client, amazon_query_vector (the embedded query), and SHOPPER_LOCATION,
    # make_eligibility_filter(), and make_proximity() from the Step 1 and 2 snippets.
    AMAZON_COLLECTION = "amazon_pickup"
    AMAZON_POP_WEIGHT = 0.10
    AMAZON_GEO_WEIGHT = 0.05
    AMAZON_CANDIDATES = 500
    amazon_filter = make_eligibility_filter(SHOPPER_LOCATION)
    amazon_proximity = make_proximity(SHOPPER_LOCATION)

    plain = (
        await client.query_points(
            collection_name=AMAZON_COLLECTION,
            query=amazon_query_vector,
            query_filter=amazon_filter,
            limit=AMAZON_CANDIDATES,
        )
    ).points
    similarity = {p.id: p.score for p in plain}
    boosted = (
        await client.query_points(
            collection_name=AMAZON_COLLECTION,
            prefetch=models.Prefetch(
                query=amazon_query_vector, filter=amazon_filter, limit=AMAZON_CANDIDATES
            ),
            query=models.FormulaQuery(
                formula=models.SumExpression(
                    sum=[
                        "$score",
                        models.MultExpression(mult=[AMAZON_POP_WEIGHT, "pop_norm"]),
                        models.MultExpression(mult=[AMAZON_GEO_WEIGHT, amazon_proximity]),
                    ]
                )
            ),
            limit=TOP_K,
            with_payload=True,
        )
    ).points

    plain_rank = {p.id: rank for rank, p in enumerate(plain, start=1)}
    rows = []
    for point in boosted:
        payload = point.payload or {}
        pop_bonus = AMAZON_POP_WEIGHT * payload["pop_norm"]
        proximity_bonus = point.score - similarity[point.id] - pop_bonus
        rows.append(
            {
                "title": str(payload["title"])[:55],
                "similarity": similarity[point.id],
                "popularity_bonus": pop_bonus,
                "proximity_bonus": proximity_bonus,
                "final_score": point.score,
                "rank_before": plain_rank[point.id],
            }
        )
    print(pd.DataFrame(rows).round(4))
```
