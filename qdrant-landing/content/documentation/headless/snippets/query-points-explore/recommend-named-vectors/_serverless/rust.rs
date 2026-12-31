use qdrant_client::serverless::{QdrantServerless, QueryPointsBuilder, RecommendInputBuilder};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    client
        .query(
            QueryPointsBuilder::new("{collection_name}")
                .query(
                    RecommendInputBuilder::default()
                        .add_positive(100)
                        .add_positive(231)
                        .add_negative(718)
                        .build(),
                )
                .limit(10)
                .using("image"),
        )
        .await?;

    Ok(())
}
