use qdrant_client::serverless::{QdrantServerless, QueryPointsBuilder, SearchParamsBuilder};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    client
        .query(
            QueryPointsBuilder::new("{collection_name}")
                .query(vec![
                    (1, 0.1),
                    (3, 0.9),
                    (5, 0.3),
                    (7, 0.7),
                    (9, 0.2),
                    (11, 0.8),
                    (13, 0.4),
                    (15, 0.6),
                ])
                .using("text")
                .params(SearchParamsBuilder::default().max_sparse_dims(4))
                .limit(10),
        )
        .await?;

    Ok(())
}
