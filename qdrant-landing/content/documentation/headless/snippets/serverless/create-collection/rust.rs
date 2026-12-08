use qdrant_client::serverless::{
    CollectionConfig, DenseVectorConfig, Distance, FloatIndex, KeywordIndex, PrecisionTier,
    QdrantServerless, SparseVectorConfig,
};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    client
        .create_collection(
            "products",
            CollectionConfig::new()
                .named_dense_vector(
                    "dense",
                    DenseVectorConfig::new(1536, Distance::Cosine)
                        .precision_tier(PrecisionTier::Medium),
                )
                .named_sparse_vector("bm25", SparseVectorConfig::new().use_idf(true))
                .payload_index("category", KeywordIndex::new())
                .payload_index("price", FloatIndex::new()),
        )
        .await?;

    Ok(())
}
