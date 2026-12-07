use qdrant_client::serverless::{
    Document, PrefetchQueryBuilder, QdrantServerless, Query, QueryPointsBuilder, Value,
};
use std::collections::HashMap;

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io")
        .api_key("<your-api-key>")
        .header("openai-api-key", "<YOUR_OPENAI_API_KEY>")
        .build()?;

    client
        .query(
            QueryPointsBuilder::new("{collection_name}")
                .add_prefetch(
                    PrefetchQueryBuilder::default()
                        .query(Query::new_nearest(Document {
                            text: "How to bake cookies?".into(),
                            model: "openai/text-embedding-3-small".into(),
                            options: HashMap::<String, Value>::from_iter(vec![(
                                "mrl".into(),
                                Value::from(64),
                            )]),
                        }))
                        .using("small")
                        .limit(1000_u64),
                )
                .query(Query::new_nearest(Document {
                    text: "How to bake cookies?".into(),
                    model: "openai/text-embedding-3-small".into(),
                    options: HashMap::new(),
                }))
                .using("large")
                .limit(10_u64)
                .build(),
        )
        .await?;

    Ok(())
}
