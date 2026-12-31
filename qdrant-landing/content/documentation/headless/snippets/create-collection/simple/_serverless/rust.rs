use qdrant_client::serverless::{CollectionConfig, DenseVectorConfig, Distance, QdrantServerless};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    client
        .create_collection(
            "{collection_name}",
            CollectionConfig::new()
                .dense_vector(DenseVectorConfig::new(100, Distance::Cosine)),
        )
        .await?;

    Ok(())
}
