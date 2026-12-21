use qdrant_client::Qdrant;
use qdrant_client::qdrant::{
    BatchErrorMode, PointId, Query, QueryBatchPointsBuilder, QueryPointsBuilder,
};

pub async fn main() -> anyhow::Result<()> {
    let client = Qdrant::from_url("http://localhost:6334").build()?; // @hide

    let searches = vec![
        QueryPointsBuilder::new("{collection_name}")
            .query(vec![0.2, 0.1, 0.9, 0.7])
            .limit(3)
            .build(),
        QueryPointsBuilder::new("{collection_name}")
            .query(Query::new_nearest(PointId::from(99999)))
            .limit(3)
            .build(),
    ];

    client
        .query_batch(
            QueryBatchPointsBuilder::new("{collection_name}", searches)
                .on_error(BatchErrorMode::FailQuery),
        )
        .await?;

    Ok(())
}
