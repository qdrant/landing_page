```python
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
```
