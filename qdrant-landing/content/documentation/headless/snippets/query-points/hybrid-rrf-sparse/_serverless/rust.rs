use qdrant_client::serverless::{
    PrefetchQueryBuilder, QdrantServerless, Query, QueryPointsBuilder, RrfBuilder,
};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    client.query(
        QueryPointsBuilder::new("{collection_name}")
            .add_prefetch(PrefetchQueryBuilder::default()
                .query(Query::new_nearest([(1, 0.22), (42, 0.8)].as_slice()))
                .using("sparse")
                .limit(20u64)
            )
            .add_prefetch(PrefetchQueryBuilder::default()
                .query(Query::new_nearest(vec![0.01, 0.45, 0.67]))
                .using("dense")
                .limit(20u64)
            )
            .query(Query::new_rrf(RrfBuilder::default()))
            .limit(10u64)
    ).await?;

    Ok(())
}
