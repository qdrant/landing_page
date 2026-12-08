use qdrant_client::serverless::{ContextInputBuilder, QdrantServerless, QueryPointsBuilder};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    client
        .query(
            QueryPointsBuilder::new("{collection_name}")
                .query(
                    ContextInputBuilder::default()
                        .add_pair(100, 718)
                        .add_pair(200, 300)
                        .build(),
                )
                .limit(10),
        )
        .await?;

    Ok(())
}
