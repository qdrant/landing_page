use qdrant_client::qdrant::{HnswConfigDiff, IndexingAlgorithm, UpdateCollectionBuilder};

pub async fn main() -> anyhow::Result<()> {
    let client = qdrant_client::Qdrant::from_url("http://localhost:6334").build()?; // @hide

    client
        .update_collection(
            UpdateCollectionBuilder::new("{collection_name}").hnsw_config(HnswConfigDiff {
                indexing_algorithm: Some(IndexingAlgorithm::Hnsw.into()),
                ..Default::default()
            }),
        )
        .await?;

    Ok(())
}
