use qdrant_client::serverless::{CollectionConfig, QdrantServerless, SparseVectorConfig};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    client
        .create_collection(
            "books",
            CollectionConfig::new()
                .named_sparse_vector("title-bm25", SparseVectorConfig::new().use_idf(true)),
        )
        .await?;

    Ok(())
}
