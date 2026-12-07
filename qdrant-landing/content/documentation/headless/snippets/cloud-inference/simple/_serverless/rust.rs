use qdrant_client::Payload;
use qdrant_client::serverless::{
    Document, PointStruct, QdrantServerless, Query, QueryPointsBuilder, UpsertPointsBuilder,
};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    let points = vec![PointStruct::new(
        1,
        Document {
            text: "Recipe for baking chocolate chip cookies".into(),
            model: "<the-model-to-use>".into(),
            ..Default::default()
        },
        Payload::try_from(serde_json::json!(
            {"topic": "cooking", "type": "dessert"}
        ))?,
    )];

    client
        .upsert_points(UpsertPointsBuilder::new("<your-collection>", points).wait(true))
        .await?;

    let query_document = Document {
        text: "How to bake cookies?".into(),
        model: "<the-model-to-use>".into(),
        ..Default::default()
    };

    let result = client
        .query(
            QueryPointsBuilder::new("<your-collection>")
                .query(Query::new_nearest(query_document))
                .build(),
        )
        .await?;

    println!("Result: {:?}", result);

    Ok(())
}
