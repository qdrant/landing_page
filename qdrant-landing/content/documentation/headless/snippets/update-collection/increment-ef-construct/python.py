from qdrant_client import QdrantClient, models  # @hide

client = QdrantClient(url="http://localhost:6333")  # @hide

# @block-start get-current-value
hnsw_config = client.get_collection(
    collection_name="{collection_name}"
).config.hnsw_config

# If ef_construct isn't set, it's derived from indexing_effort, which defaults to medium
default_ef = {
    models.IndexingEffort.LOW: 64,
    models.IndexingEffort.MEDIUM: 100,
    models.IndexingEffort.HIGH: 200,
    models.IndexingEffort.XHIGH: 400,
}
base_ef = hnsw_config.ef_construct
if base_ef is None:
    base_ef = default_ef[hnsw_config.indexing_effort or models.IndexingEffort.MEDIUM]
# @block-end get-current-value

# @block-start update-collection
client.update_collection(
    collection_name="{collection_name}",
    hnsw_config=models.HnswConfigDiff(ef_construct=base_ef + 1),
)
# @block-end update-collection
