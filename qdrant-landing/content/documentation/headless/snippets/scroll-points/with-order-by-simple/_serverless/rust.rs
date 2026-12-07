use qdrant_client::serverless::{OrderByBuilder, QdrantServerless, ScrollPointsBuilder};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    client
        .scroll(
            ScrollPointsBuilder::new("{collection_name}")
                .limit(15)
                .order_by(OrderByBuilder::new("timestamp")),
        )
        .await?;

    Ok(())
}
