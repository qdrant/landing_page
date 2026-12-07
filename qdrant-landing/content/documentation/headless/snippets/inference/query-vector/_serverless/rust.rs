use qdrant_client::serverless::{QdrantServerless, Query, QueryPointsBuilder};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    client
        .query(
            QueryPointsBuilder::new("{collection_name}")
                .query(Query::new_nearest(vec![0.12, 0.34, 0.56, 0.78]))
        )
        .await?;

    Ok(())
}
