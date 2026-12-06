use qdrant_client::serverless::{
    Condition, Direction, Filter, OrderByBuilder, PrefetchQueryBuilder, QdrantServerless, Query,
    QueryPointsBuilder, Range,
};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    client.query(
        QueryPointsBuilder::new("{collection_name}")
            .add_prefetch(PrefetchQueryBuilder::default()
                .query(Query::new_nearest(vec![0.01, 0.45, 0.67]))
                .filter(Filter::must([Condition::range(
                    "price",
                    Range {
                        gte: Some(10.0),
                        lte: Some(80.0),
                        ..Default::default()
                    },
                )]))
                .limit(100u64)
            )
            .query(Query::new_order_by(
                OrderByBuilder::new("price").direction(Direction::Asc.into()),
            ))
            .limit(10u64)
            .with_payload(true)
    ).await?;

    Ok(())
}
