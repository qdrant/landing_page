use qdrant_client::serverless::{
    CollectionConfig, DenseVectorConfig, Distance, KeywordIndex, QdrantServerless, TextIndex,
    Tokenizer,
};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    client
        .create_collection(
            "books",
            CollectionConfig::new()
                .named_dense_vector(
                    "description-dense",
                    DenseVectorConfig::new(384, Distance::Cosine),
                )
                .payload_index(
                    "title",
                    TextIndex::new()
                        .tokenizer(Tokenizer::Word)
                        .phrase_matching(true)
                        .bm25_scoring(),
                )
                .payload_index("author", KeywordIndex::new()),
        )
        .await?;

    Ok(())
}
