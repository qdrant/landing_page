use qdrant_client::serverless::{
    Condition, Document, Filter, QdrantServerless, Query, QueryBatchPointsBuilder,
    QueryPointsBuilder,
};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    let strict_filter = Filter::must([Condition::matches("title", "time travel".to_string())]);
    let relaxed_filter = Filter::must([Condition::matches("title", "time travel".to_string())]);

    let searches = vec![
        QueryPointsBuilder::new("books")
            .query(Query::new_nearest(Document::new(
                "time travel",
                "sentence-transformers/all-minilm-l6-v2",
            )))
            .using("description-dense")
            .filter(strict_filter)
            .with_payload(true)
            .build(),
        QueryPointsBuilder::new("books")
            .query(Query::new_nearest(Document::new(
                "time travel",
                "sentence-transformers/all-minilm-l6-v2",
            )))
            .using("description-dense")
            .filter(relaxed_filter)
            .with_payload(true)
            .build(),
        QueryPointsBuilder::new("books")
            .query(Query::new_nearest(Document::new(
                "time travel",
                "sentence-transformers/all-minilm-l6-v2",
            )))
            .using("description-dense")
            .with_payload(true)
            .build(),
    ];

    client
        .query_batch(QueryBatchPointsBuilder::new("books", searches))
        .await?;

    Ok(())
}
