use qdrant_client::serverless::{
    Condition, Document, Filter, QdrantServerless, Query, QueryPointsBuilder,
};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    let filter = Filter::should([
        Condition::matches("author", "Larry Niven".to_string()),
        Condition::matches("author", "Jerry Pournelle".to_string()),
    ]);

    client
        .query(
            QueryPointsBuilder::new("books")
                .query(Query::new_nearest(Document::new(
                    "space opera",
                    "sentence-transformers/all-minilm-l6-v2",
                )))
                .using("description-dense")
                .filter(filter)
                .with_payload(true)
                .build(),
        )
        .await?;

    Ok(())
}
