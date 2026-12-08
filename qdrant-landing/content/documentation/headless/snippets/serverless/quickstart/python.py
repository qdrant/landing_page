# mypy: disable-error-code="arg-type,index"
# @block-start connect
from qdrant_client.models import Document, Fusion, FusionQuery, PointStruct, Prefetch, TextQuery
from qdrant_client.serverless import QdrantServerless
from qdrant_client.serverless.models import (
    DenseVectorConfig,
    Distance,
    Language,
    StopwordsSet,
    TextIndex,
    TextScoringParams,
    TextScoringType,
    TokenizerType,
)

client = QdrantServerless(
    url="https://serverless.<region>.cloud.qdrant.io",
    api_key="<your-api-key>",
)
# @block-end connect

# @block-start create-collection
if not client.collection_exists("menu"):
    client.create_collection(
        "menu",
        dense_vectors={"dense": DenseVectorConfig(size=384, distance=Distance.COSINE)},
        payload_indexes={
            "description": TextIndex(
                tokenizer=TokenizerType.WORD,
                stopwords=StopwordsSet(languages=[Language.ENGLISH]),
                scoring=TextScoringParams(type=TextScoringType.BM25),
            )
        },
    )
# @block-end create-collection

# @block-start ingest
MODEL = "sentence-transformers/all-minilm-l6-v2"

menu = [
    {"name": "Garden Salad", "description": "Crisp romaine, cherry tomatoes, cucumber, and lemon vinaigrette", "price": 9.0},
    {"name": "Falafel Wrap", "description": "Chickpea fritters with tahini, pickled turnip, and parsley", "price": 11.5},
    {"name": "Mushroom Risotto", "description": "Arborio rice slow-cooked with porcini and parmesan", "price": 16.0},
    {"name": "Roasted Cauliflower", "description": "Whole head charred with cumin, pomegranate, and herbs", "price": 13.0},
    {"name": "Caprese Salad", "description": "Buffalo mozzarella, basil, and heirloom tomatoes with olive oil", "price": 12.0},
    {"name": "Lentil Soup", "description": "Red lentils simmered with carrot, celery, and cumin", "price": 8.0},
    {"name": "Grilled Ribeye", "description": "Twelve-ounce cut finished with herb butter", "price": 32.0},
    {"name": "Clam Chowder", "description": "New England style, with potato, bacon, and thyme", "price": 12.0},
    {"name": "Roast Chicken", "description": "Half bird with lemon, garlic, and pan drippings", "price": 19.0},
    {"name": "Seared Salmon", "description": "Fillet with dill cream and charred lemon", "price": 24.0},
    {"name": "Tiramisu", "description": "Espresso-soaked ladyfingers layered with mascarpone", "price": 8.5},
]

client.upsert(
    "menu",
    points=[
        PointStruct(
            id=idx,
            vector={"dense": Document(text=item["description"], model=MODEL)},
            payload=item,
        )
        for idx, item in enumerate(menu)
    ],
    wait=True,
)
# @block-end ingest

# @block-start semantic-search
results = client.query_points(
    "menu",
    query=Document(text="vegetarian dishes", model=MODEL),
    using="dense",
    limit=3,
    with_payload=True,
).points

for hit in results:
    print(hit.payload["name"], hit.score)
# @block-end semantic-search

# @block-start keyword-search
results = client.query_points(
    "menu",
    query=TextQuery(text="tahini"),
    using="description",
    limit=3,
    with_payload=True,
).points

for hit in results:
    print(hit.payload["name"], hit.score)
# @block-end keyword-search

# @block-start hybrid-search
query = "a vegetarian dish with tahini"

results = client.query_points(
    "menu",
    prefetch=[
        Prefetch(query=Document(text=query, model=MODEL), using="dense", limit=10),
        Prefetch(query=TextQuery(text=query), using="description", limit=10),
    ],
    query=FusionQuery(fusion=Fusion.RRF),
    limit=3,
    with_payload=True,
).points

for hit in results:
    print(hit.payload["name"], hit.score)
# @block-end hybrid-search

# @block-start delete-collection
client.delete_collection("menu")
# @block-end delete-collection
