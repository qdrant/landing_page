use anyhow::Context;
use qdrant_client::qdrant::{HnswConfigDiffBuilder, IndexingEffort, UpdateCollectionBuilder};

pub async fn main() -> anyhow::Result<()> {
    let client = qdrant_client::Qdrant::from_url("http://localhost:6334").build()?; // @hide

    // @block-start get-current-value
    let hnsw_config = client
        .collection_info("{collection_name}")
        .await?
        .result
        .and_then(|info| info.config)
        .and_then(|config| config.hnsw_config)
        .context("collection info has no HNSW config")?;

    // If ef_construct isn't set, it's derived from indexing_effort, which defaults to medium
    let effort = hnsw_config
        .indexing_effort
        .and_then(|effort| IndexingEffort::try_from(effort).ok())
        .unwrap_or(IndexingEffort::Medium);
    let base_ef = hnsw_config.ef_construct.unwrap_or(match effort {
        IndexingEffort::Low => 64,
        IndexingEffort::High => 200,
        IndexingEffort::XHigh => 400,
        _ => 100,
    });
    // @block-end get-current-value

    // @block-start update-collection
    client
        .update_collection(
            UpdateCollectionBuilder::new("{collection_name}")
                .hnsw_config(HnswConfigDiffBuilder::default().ef_construct(base_ef + 1)),
        )
        .await?;
    // @block-end update-collection

    Ok(())
}
