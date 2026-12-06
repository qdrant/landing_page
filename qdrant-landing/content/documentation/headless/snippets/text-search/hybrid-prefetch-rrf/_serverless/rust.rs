use qdrant_client::serverless::{
    Document, Fusion, PrefetchQueryBuilder, QdrantServerless, Query, QueryPointsBuilder,
};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    let dense_prefetch = PrefetchQueryBuilder::default()
        .query(Query::new_nearest(Document::new(
            "time travel",
            "sentence-transformers/all-minilm-l6-v2",
        )))
        .using("description-dense")
        .score_threshold(0.5)
        .build();

    let bm25_prefetch = PrefetchQueryBuilder::default()
        .query(Query::new_text("time travel"))
        .using("title")
        .build();

    client
        .query(
            QueryPointsBuilder::new("books")
                .add_prefetch(dense_prefetch)
                .add_prefetch(bm25_prefetch)
                .query(Query::new_fusion(Fusion::Rrf))
                .limit(10)
                .with_payload(true)
                .build(),
        )
        .await?;

    Ok(())
}
