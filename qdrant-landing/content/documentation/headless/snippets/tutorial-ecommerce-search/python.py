# @block-start setup
import csv
import os
import sys
from io import StringIO
from math import asin, cos, radians, sin, sqrt
from uuid import uuid4

import httpx
from fastembed import TextEmbedding
from qdrant_client import QdrantClient, models

if "--cloud" in sys.argv:
    client = QdrantClient(
        url=os.environ["QDRANT_URL"],
        api_key=os.environ["QDRANT_API_KEY"],
    )
else:
    client = QdrantClient(url="http://127.0.0.1:6333")

collection = f"desks_{uuid4().hex}"
revision = "3b74dcf4ba29ab8ff3e6a50b5b09fc627cb882b5"
base = f"https://raw.githubusercontent.com/wayfair/WANDS/{revision}/dataset"


def rows(name: str):
    response = httpx.get(f"{base}/{name}.csv", timeout=120)
    response.raise_for_status()
    return csv.DictReader(StringIO(response.text), delimiter="\t")


# WANDS query 418 is "writing desk".
grades = {"Exact": 2, "Partial": 1, "Irrelevant": 0}
labels = {
    int(row["product_id"]): grades[row["label"]]
    for row in rows("label") if row["query_id"] == "418"
}
shopper = models.GeoPoint(lat=52.2297, lon=21.0122)
locations = [
    (52.233, 21.020), (52.238, 21.035), (52.247, 20.985), (52.258, 21.096),
    (52.312, 21.043), (52.126, 21.034), (52.409, 21.014), (52.227, 20.909),
]
ids, texts, payloads = [], [], []
for row in rows("product"):
    pid = int(row["product_id"])
    if pid not in labels:
        continue
    ids.append(pid)
    texts.append(row["product_name"] + ". " + row["product_description"])
    offer = {
        "name": row["product_name"],
        "in_stock": pid % 7 != 0,
        "free_returns": pid % 3 == 0,
    }
    if pid % 37 != 0:
        lat, lon = locations[pid % len(locations)]
        offer["pickup_location"] = {"lat": lat, "lon": lon}
    payloads.append(offer)

encoder = TextEmbedding("BAAI/bge-small-en-v1.5", threads=2)
client.create_collection(
    collection,
    vectors_config=models.VectorParams(
        size=encoder.embedding_size,
        distance=models.Distance.COSINE,
    ),
)
client.create_payload_index(collection, "in_stock", models.PayloadSchemaType.BOOL)
client.create_payload_index(collection, "pickup_location", models.PayloadSchemaType.GEO)
client.create_payload_index(collection, "free_returns", models.PayloadSchemaType.BOOL)
client.upload_collection(
    collection, ids=ids, payload=payloads, wait=True,
    vectors=(v.tolist() for v in encoder.passage_embed(texts, batch_size=32)),
)
print("Collection:", collection)
print("Uploaded:", client.count(collection).count)


def embed_query(text: str) -> list[float]:
    return next(iter(encoder.query_embed(text))).tolist()


def show(
    stage: str,
    hits: list[models.ScoredPoint],
    filters: models.Filter | None = None,
) -> None:
    print(f"\n{stage}")
    if filters is not None:
        count = client.count(collection, count_filter=filters).count
        print("Eligible offers:", count)
    print("Rank  Score  Distance  Stock  Free returns  Product")
    for rank, hit in enumerate(hits, 1):
        offer = hit.payload or {}
        distance = "n/a"
        if location := offer.get("pickup_location"):
            # Great-circle distance for display only.
            lat = radians(location["lat"])
            origin = radians(shopper.lat)
            delta = radians(location["lon"] - shopper.lon)
            a = sin((lat - origin) / 2) ** 2 + cos(origin) * cos(lat) * sin(delta / 2) ** 2
            distance = f"{12_742 * asin(sqrt(a)):.2f} km"
        stock = "yes" if offer["in_stock"] else "no"
        returns = "yes" if offer["free_returns"] else "no"
        print(f"{rank:>4}  {hit.score:.3f}  {distance:>8}  {stock:>5}  {returns:>12}  {offer['name']}")
# @block-end setup

# @block-start baseline
# Embed the query with the same model as the catalog.
query_text = "writing desk"
query_vector = embed_query(query_text)

baseline = client.query_points(
    collection_name=collection,
    query=query_vector,
    limit=5,
).points
show(f"Similarity only: {query_text}", baseline)
# @block-end baseline

# @block-start filter
def within_radius(radius: int) -> models.FieldCondition:
    return models.FieldCondition(
        key="pickup_location",
        geo_radius=models.GeoRadius(center=shopper, radius=radius),
    )


nearby = within_radius(
    radius=5_000,  # Meters from the shopper
)
stock = models.FieldCondition(
    key="in_stock",
    match=models.MatchValue(value=True),
)
# Both conditions must match the same offer.
requirements = models.Filter(
    must=[
        nearby,
        stock,
    ],
)

filtered = client.query_points(
    collection_name=collection,
    query=query_vector,
    query_filter=requirements,
    limit=5,
).points
show("Filtered offers", filtered, requirements)
# @block-end filter

# @block-start returns
returns_weight = 0.08
free_returns = models.FieldCondition(
    key="free_returns",
    match=models.MatchValue(value=True),
)
# The condition contributes 1 for a match and 0 otherwise.
bonus = models.MultExpression(
    mult=[returns_weight, free_returns],
)
returns_only = models.FormulaQuery(
    formula=models.SumExpression(sum=["$score", bonus])
)
# @block-end returns

# @block-start prefetch
# Compare boosts on the same set of in-stock offers within 15 km.
eligible = models.Filter(
    must=[within_radius(15_000), stock],
)


def rank_offers(
    formula: models.FormulaQuery,
    candidates: int = 25,
):
    prefetch = models.Prefetch(
        query=query_vector,
        filter=eligible,
        limit=candidates,  # Offers to rescore
    )
    return client.query_points(
        collection_name=collection,
        prefetch=prefetch,
        query=formula,
        limit=5,  # Results to return
    ).points


show("Free returns bonus", rank_offers(returns_only), eligible)
# @block-end prefetch

# @block-start combined
scale_m = 5_000
distance = models.GeoDistance(
    geo_distance=models.GeoDistanceParams(
        origin=shopper, to="pickup_location",
    )
)
params = models.DecayParamsExpression(
    x=distance,
    target=0,
    scale=scale_m,  # Distance in meters
    midpoint=0.5,  # Half the bonus at this distance
)
decay = models.GaussDecayExpression(gauss_decay=params)


def with_proximity(weight: float) -> models.FormulaQuery:
    proximity = models.MultExpression(mult=[weight, decay])
    score = models.SumExpression(
        sum=["$score", bonus, proximity],
    )
    return models.FormulaQuery(formula=score)


proximity_weight = 0.06
combined = with_proximity(proximity_weight)
ranked = rank_offers(combined)
show("Free returns and proximity", ranked)
# @block-end combined

# @block-start candidates
for weight in (proximity_weight, 0.15):
    formula = with_proximity(weight)

    # Score all eligible offers in this sample catalog.
    reference_top5 = rank_offers(
        formula, candidates=len(ids),
    )
    reference_ids = {hit.id for hit in reference_top5}

    # Count how many of those five each shortlist keeps.
    print("Proximity weight:", weight)
    for limit in (25, 15, 10, 5):
        results = rank_offers(formula, candidates=limit)
        result_ids = {hit.id for hit in results}
        overlap = len(reference_ids & result_ids)
        print(limit, "candidates:", overlap, "of 5")
# @block-end candidates

# @block-start accuracy
# Keep the full ranking for NDCG.
reference = client.query_points(
    collection_name=collection,
    query=query_vector,
    query_filter=eligible,
    search_params=models.SearchParams(exact=True),
    limit=len(ids),
).points
retrieved = client.query_points(
    collection_name=collection,
    query=query_vector,
    query_filter=eligible,
    limit=5,
).points
expected = {hit.id for hit in reference[:5]}
actual = {hit.id for hit in retrieved}
print("Recall@5:", len(expected & actual) / 5)
# @block-end accuracy

# @block-start relevance
from math import log2


def dcg(values: list[int]) -> float:
    # Give higher ranks more credit.
    return sum(
        (2**grade - 1) / log2(rank + 1)
        for rank, grade in enumerate(values, 1)
    )


# WANDS labels are specific to the original query.
if query_text == "writing desk":
    grades_in_stock = [labels[int(hit.id)] for hit in reference]
    ideal = sorted(grades_in_stock, reverse=True)[:5]
    for name, hits in [("Filtered", reference[:5]), ("Boosted", ranked)]:
        scores = [labels[int(hit.id)] for hit in hits]
        print(name, "NDCG@5:", dcg(scores) / dcg(ideal))
else:
    print("NDCG skipped: no ratings for this query.")
# @block-end relevance
