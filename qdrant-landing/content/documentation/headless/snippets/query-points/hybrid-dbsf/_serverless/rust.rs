use qdrant_client::serverless::{
    Fusion, PrefetchQueryBuilder, QdrantServerless, Query, QueryPointsBuilder,
};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    client.query(
        QueryPointsBuilder::new("{collection_name}")
            .add_prefetch(PrefetchQueryBuilder::default()
                .query(Query::new_text("time travel"))
                .using("title")
                .limit(20u64)
            )
            .add_prefetch(PrefetchQueryBuilder::default()
                .query(Query::new_nearest(vec![0.01, 0.45, 0.67]))
                .using("dense")
                .limit(20u64)
            )
            .query(Query::new_fusion(Fusion::Dbsf))
    ).await?;

    Ok(())
}
