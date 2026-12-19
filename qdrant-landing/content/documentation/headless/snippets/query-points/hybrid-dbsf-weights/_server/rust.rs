use qdrant_client::qdrant::query::Variant;
use qdrant_client::qdrant::{Dbsf, Query, QueryPointsBuilder};
use qdrant_client::Qdrant;

pub async fn main() -> anyhow::Result<()> {
    let client = Qdrant::from_url("http://localhost:6334").build()?; // @hide

    client
        .query(
            QueryPointsBuilder::new("{collection_name}")
                // .add_prefetch(...)  <┐
                // .add_prefetch(...)  <┴─ 2+ prefetches here
                .query(Query {
                    variant: Some(Variant::Dbsf(Dbsf {
                        weights: vec![0.7, 0.3],
                    })),
                })
                .limit(10),
        )
        .await?;

    Ok(())
}
