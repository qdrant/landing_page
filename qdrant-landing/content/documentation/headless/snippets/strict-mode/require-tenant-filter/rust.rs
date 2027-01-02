use qdrant_client::qdrant::{CreateCollectionBuilder, StrictModeConfig};
use qdrant_client::Qdrant;

pub async fn main() -> anyhow::Result<()> {
    let client = Qdrant::from_url("http://localhost:6334").build()?; // @hide

    client
        .create_collection(
            CreateCollectionBuilder::new("{collection_name}").strict_mode_config(StrictModeConfig {
                enabled: Some(true),
                require_tenant_filter: Some(true),
                ..Default::default()
            }),
        )
        .await?;

    Ok(())
}
