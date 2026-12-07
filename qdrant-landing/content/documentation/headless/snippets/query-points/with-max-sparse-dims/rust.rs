use qdrant_client::qdrant::{QueryPointsBuilder, SearchParams};
use qdrant_client::Qdrant;

pub async fn main() -> anyhow::Result<()> {
    let client = Qdrant::from_url("http://localhost:6334").build()?; // @hide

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
                .params(SearchParams {
                    max_sparse_dims: Some(4),
                    ..Default::default()
                })
                .limit(10),
        )
        .await?;

    Ok(())
}
