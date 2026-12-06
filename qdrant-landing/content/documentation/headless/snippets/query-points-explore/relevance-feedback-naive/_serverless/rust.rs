use qdrant_client::serverless::{
    FeedbackItemBuilder, FeedbackStrategyBuilder, PointId, QdrantServerless, Query,
    QueryPointsBuilder, RelevanceFeedbackInputBuilder, VectorInput,
};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    let _points = client.query(
        QueryPointsBuilder::new("{collection_name}")
            .query(Query::new_relevance_feedback(
                RelevanceFeedbackInputBuilder::new(vec![0.01, 0.45, 0.67])
                    .add_feedback(FeedbackItemBuilder::new(VectorInput::new_id(PointId::from(111)), 0.68))
                    .add_feedback(FeedbackItemBuilder::new(VectorInput::new_id(PointId::from(222)), 0.72))
                    .add_feedback(FeedbackItemBuilder::new(VectorInput::new_id(PointId::from(333)), 0.61))
                    .strategy(FeedbackStrategyBuilder::naive(0.12, 0.43, 0.16))
            ))
            .limit(10u64)
    ).await?;

    Ok(())
}
