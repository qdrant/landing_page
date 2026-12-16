use qdrant_client::serverless::{Condition, FacetCountsBuilder, Filter, QdrantServerless};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    client
        .facet(
            FacetCountsBuilder::new("{collection_name}", "size").filter(Filter::must([
                Condition::matches("color", "red".to_string()),
            ])),
        )
        .await?;

    Ok(())
}
