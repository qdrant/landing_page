use qdrant_client::serverless::{CollectionConfig, QdrantServerless, SparseVectorConfig};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    client
        .create_collection(
            "{collection_name}",
            CollectionConfig::new()
                .named_sparse_vector("text", SparseVectorConfig::new().use_idf(true)),
        )
        .await?;

    Ok(())
}
