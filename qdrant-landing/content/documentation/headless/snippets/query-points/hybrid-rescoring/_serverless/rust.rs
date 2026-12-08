use qdrant_client::serverless::{PrefetchQueryBuilder, QdrantServerless, Query, QueryPointsBuilder};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    client.query(
        QueryPointsBuilder::new("{collection_name}")
            .add_prefetch(PrefetchQueryBuilder::default()
                .query(Query::new_nearest(vec![1.0, 23.0, 45.0, 67.0]))
                .using("mrl_small")
                .limit(1000u64)
            )
            .query(Query::new_nearest(vec![0.01, 0.299, 0.45, 0.67]))
            .using("full")
            .limit(10u64)
    ).await?;

    Ok(())
}
