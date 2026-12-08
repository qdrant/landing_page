use qdrant_client::serverless::{Condition, CountPointsBuilder, Filter, QdrantServerless};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    client
        .count(
            CountPointsBuilder::new("{collection_name}")
                .filter(Filter::must([Condition::matches(
                    "color",
                    "red".to_string(),
                )]))
                .exact(true),
        )
        .await?;

    Ok(())
}
