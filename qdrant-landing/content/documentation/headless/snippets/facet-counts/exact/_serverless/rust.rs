use qdrant_client::serverless::{FacetCountsBuilder, QdrantServerless};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    client
        .facet(FacetCountsBuilder::new("{collection_name}", "size").exact(true))
        .await?;

    Ok(())
}
