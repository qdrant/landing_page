use qdrant_client::serverless::{
    Condition, Filter, NestedCondition, QdrantServerless, ScrollPointsBuilder,
};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    client
        .scroll(
            ScrollPointsBuilder::new("{collection_name}").filter(Filter::must([
                NestedCondition {
                    key: "diet".to_string(),
                    filter: Some(Filter::must([
                        Condition::matches("food", "meat".to_string()),
                        Condition::matches("likes", true),
                    ])),
                }
                .into(),
                Condition::has_id([1]),
            ])),
        )
        .await?;

    Ok(())
}
