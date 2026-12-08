use qdrant_client::serverless::{
    Condition, Filter, QdrantServerless, QueryBatchPointsBuilder, QueryPointsBuilder,
    RecommendInputBuilder,
};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    let filter = Filter::must([Condition::matches("city", "London".to_string())]);

    let recommend_queries = vec![
        QueryPointsBuilder::new("{collection_name}")
            .query(
                RecommendInputBuilder::default()
                    .add_positive(100)
                    .add_positive(231)
                    .add_negative(718)
                    .build(),
            )
            .filter(filter.clone())
            .limit(3)
            .build(),
        QueryPointsBuilder::new("{collection_name}")
            .query(
                RecommendInputBuilder::default()
                    .add_positive(200)
                    .add_positive(67)
                    .add_negative(300)
                    .build(),
            )
            .filter(filter)
            .limit(3)
            .build(),
    ];

    client
        .query_batch(QueryBatchPointsBuilder::new(
            "{collection_name}",
            recommend_queries,
        ))
        .await?;

    Ok(())
}
