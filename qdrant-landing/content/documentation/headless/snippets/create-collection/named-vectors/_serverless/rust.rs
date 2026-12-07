use qdrant_client::serverless::{
    CollectionConfig, DenseVectorConfig, Distance, QdrantServerless, SparseVectorConfig,
};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    client
        .create_collection(
            "{collection_name}",
            CollectionConfig::new()
                .named_dense_vector("image", DenseVectorConfig::new(4, Distance::Dot))
                .named_dense_vector("text", DenseVectorConfig::new(5, Distance::Cosine))
                .named_sparse_vector("text-sparse", SparseVectorConfig::new()),
        )
        .await?;

    Ok(())
}
