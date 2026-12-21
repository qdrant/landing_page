use qdrant_client::qdrant::{RescoringStrategy, UpdateCollectionBuilder};
use qdrant_client::Qdrant;

pub async fn main() -> anyhow::Result<()> {
    let client = Qdrant::from_url("http://localhost:6334").build()?; // @hide

    client
        .update_collection(
            UpdateCollectionBuilder::new("{collection_name}")
                .rescoring_strategy(RescoringStrategy::RescoringAuto.into()),
        )
        .await?;

    Ok(())
}
