use qdrant_client::qdrant::CreateFullSnapshotRequestBuilder;
use qdrant_client::Qdrant;

pub async fn main() -> anyhow::Result<()> {
    let client = Qdrant::from_url("http://localhost:6334").build()?;

    client.create_full_snapshot(CreateFullSnapshotRequestBuilder::new()).await?;

    Ok(())
}
