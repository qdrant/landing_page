use qdrant_client::serverless::{PointsIdsList, QdrantServerless, SetPayloadPointsBuilder};
use qdrant_client::Payload;
use serde_json::json;

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    client
        .overwrite_payload(
            SetPayloadPointsBuilder::new(
                "{collection_name}",
                Payload::try_from(json!({
                    "property1": "string",
                    "property2": "string",
                }))
                .unwrap(),
            )
            .points_selector(PointsIdsList {
                ids: vec![0.into(), 3.into(), 10.into()],
            })
            .wait(true),
        )
        .await?;

    Ok(())
}
