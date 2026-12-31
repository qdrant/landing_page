use anyhow::Context;
use qdrant_client::qdrant::{HnswConfigDiffBuilder, UpdateCollectionBuilder};

pub async fn main() -> anyhow::Result<()> {
    let client = qdrant_client::Qdrant::from_url("http://localhost:6334").build()?; // @hide

    // @block-start get-current-value
    let base_threshold = client
        .collection_info("{collection_name}")
        .await?
        .result
        .and_then(|info| info.config)
        .and_then(|config| config.hnsw_config)
        .and_then(|hnsw| hnsw.full_scan_threshold)
        .context("collection info has no full_scan_threshold")?;
    // @block-end get-current-value

    // @block-start update-collection
    client
        .update_collection(
            UpdateCollectionBuilder::new("{collection_name}").hnsw_config(
                HnswConfigDiffBuilder::default().full_scan_threshold(base_threshold + 1),
            ),
        )
        .await?;
    // @block-end update-collection

    Ok(())
}
