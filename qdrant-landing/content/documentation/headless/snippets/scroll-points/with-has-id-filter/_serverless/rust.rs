use qdrant_client::serverless::{Condition, Filter, QdrantServerless, ScrollPointsBuilder};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide
    
    client
        .scroll(
            ScrollPointsBuilder::new("{collection_name}")
                .filter(Filter::must([Condition::has_id([1, 3, 5, 7, 9, 11])])),
        )
        .await?;

    Ok(())
}
