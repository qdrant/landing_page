use qdrant_client::serverless::{Condition, Filter, QdrantServerless, Range, ScrollPointsBuilder};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    client
        .scroll(
            ScrollPointsBuilder::new("{collection_name}").filter(Filter::should([
                Condition::range(
                    "country.cities[].population",
                    Range {
                        gte: Some(9.0),
                        ..Default::default()
                    },
                ),
            ])),
        )
        .await?;

    Ok(())
}
