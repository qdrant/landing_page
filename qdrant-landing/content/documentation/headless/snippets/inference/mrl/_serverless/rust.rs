use qdrant_client::Payload;
use qdrant_client::serverless::{
    Document, NamedVectors, PointStruct, QdrantServerless, UpsertPointsBuilder, Value,
};
use std::collections::HashMap;

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io")
        .api_key("<your-api-key>")
        .header("openai-api-key", "<YOUR_OPENAI_API_KEY>")
        .build()?;

    client
        .upsert_points(
            UpsertPointsBuilder::new(
                "{collection_name}",
                vec![PointStruct::new(
                    1,
                    NamedVectors::default()
                        .add_vector(
                            "large",
                            Document {
                                text: "Recipe for baking chocolate chip cookies".into(),
                                model: "openai/text-embedding-3-small".into(),
                                options: HashMap::new(),
                            },
                        )
                        .add_vector(
                            "small",
                            Document {
                                text: "Recipe for baking chocolate chip cookies".into(),
                                model: "openai/text-embedding-3-small".into(),
                                options: HashMap::<String, Value>::from_iter(vec![(
                                    "mrl".into(),
                                    Value::from(64),
                                )]),
                            },
                        ),
                    Payload::default(),
                )],
            )
            .wait(true),
        )
        .await?;

    Ok(())
}
