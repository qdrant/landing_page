use qdrant_client::qdrant::QueryPointsBuilder;
use qdrant_client::Qdrant;

pub async fn main() -> anyhow::Result<()> {
    let client = Qdrant::from_url("http://localhost:6334").build()?;

    client
        .query(
            QueryPointsBuilder::new("{collection_name}")
                .query(vec![(1, 0.1), (3, 0.2), (5, 0.3), (7, 0.4)])
                .using("text"),
        )
        .await?;

    Ok(())
}
