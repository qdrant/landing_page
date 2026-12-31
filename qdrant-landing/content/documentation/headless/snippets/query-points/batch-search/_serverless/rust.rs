use qdrant_client::serverless::{
    Condition, Filter, QdrantServerless, QueryBatchPointsBuilder, QueryPointsBuilder,
};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    let filter = Filter::must([Condition::matches("city", "London".to_string())]);

    let searches = vec![
        QueryPointsBuilder::new("{collection_name}")
            .query(vec![0.2, 0.1, 0.9, 0.7])
            .limit(3)
            .filter(filter.clone())
            .build(),
        QueryPointsBuilder::new("{collection_name}")
            .query(vec![0.5, 0.3, 0.2, 0.3])
            .limit(3)
            .filter(filter)
            .build(),
    ];

    client
            .query_batch(QueryBatchPointsBuilder::new("{collection_name}", searches))
            .await?;

    Ok(())
}
