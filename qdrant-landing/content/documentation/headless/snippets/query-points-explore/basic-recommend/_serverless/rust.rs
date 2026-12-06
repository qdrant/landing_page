use qdrant_client::serverless::{
    Condition, Filter, QdrantServerless, QueryPointsBuilder, RecommendInputBuilder,
    RecommendStrategy,
};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide
    
    client
        .query(
            QueryPointsBuilder::new("{collection_name}")
                .query(
                    RecommendInputBuilder::default()
                        .add_positive(100)
                        .add_positive(231)
                        .add_positive(vec![0.2, 0.3, 0.4, 0.5])
                        .add_negative(718)
                        .strategy(RecommendStrategy::AverageVector)
                        .build(),
                )
                .limit(3)
                .filter(Filter::must([Condition::matches(
                    "city",
                    "London".to_string(),
                )])),
        )
        .await?;

    Ok(())
}
