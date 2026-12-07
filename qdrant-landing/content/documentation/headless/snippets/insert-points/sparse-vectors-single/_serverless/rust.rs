use qdrant_client::serverless::{
    NamedVectors, PointStruct, QdrantServerless, UpsertPointsBuilder, Vector,
};

use qdrant_client::Payload;

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    let points = vec![PointStruct::new(
        1,
        NamedVectors::default().add_vector(
            "text",
            Vector::new_sparse(vec![1, 3, 5, 7], vec![0.1, 0.2, 0.3, 0.4]),
        ),
        Payload::new(),
    )];

    client
        .upsert_points(UpsertPointsBuilder::new("{collection_name}", points))
        .await?;

    Ok(())
}
