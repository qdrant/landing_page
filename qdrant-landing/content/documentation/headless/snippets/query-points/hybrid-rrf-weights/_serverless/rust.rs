use qdrant_client::serverless::{QdrantServerless, Query, QueryPointsBuilder, RrfBuilder};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    client
        .query(
            QueryPointsBuilder::new("{collection_name}")
                // .add_prefetch(...)  <┐
                // .add_prefetch(...)  <┴─ 2+ prefetches here
                .query(Query::new_rrf(RrfBuilder::new().weights(vec![3.0, 1.0]))),
        )
        .await?;

    Ok(())
}
