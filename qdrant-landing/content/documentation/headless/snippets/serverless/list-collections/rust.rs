use qdrant_client::serverless::{ListCollectionsBuilder, QdrantServerless};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    client.list_collections(ListCollectionsBuilder::new()).await?;

    Ok(())
}
