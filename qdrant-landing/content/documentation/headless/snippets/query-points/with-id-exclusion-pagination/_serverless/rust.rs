use qdrant_client::serverless::{Condition, Filter, QdrantServerless, QueryPointsBuilder};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    let seen_ids = vec![83461u64, 19284, 57392, 44017, 91825]; // IDs returned on previous pages

    client
        .query(
            QueryPointsBuilder::new("{collection_name}")
                .query(vec![0.2, 0.1, 0.9, 0.7])
                .filter(Filter::must_not([Condition::has_id(seen_ids)]))
                .limit(5),
        )
        .await?;

    Ok(())
}
