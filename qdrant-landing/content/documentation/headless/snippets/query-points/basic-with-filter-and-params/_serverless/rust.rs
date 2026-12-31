use qdrant_client::serverless::{Condition, Filter, QdrantServerless, QueryPointsBuilder};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    client
        .query(
            QueryPointsBuilder::new("{collection_name}")
                .query(vec![0.2, 0.1, 0.9, 0.7])
                .limit(3)
                .filter(Filter::must([Condition::matches(
                    "city",
                    "London".to_string(),
                )])),
        )
        .await?;

    Ok(())
}
