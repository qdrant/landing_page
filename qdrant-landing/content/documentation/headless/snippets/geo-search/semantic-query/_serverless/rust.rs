use qdrant_client::serverless::{
    Condition, Document, Filter, GeoPoint, GeoRadius, QdrantServerless, Query, QueryPointsBuilder,
};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    let results = client
        .query(
            QueryPointsBuilder::new("venues")
                .query(Query::new_nearest(Document::new(
                    "quiet café to work from",
                    "sentence-transformers/all-minilm-l6-v2",
                )))
                .filter(Filter::must([Condition::geo_radius(
                    "location",
                    GeoRadius {
                        center: Some(GeoPoint {
                            lon: 13.403683,
                            lat: 52.520711,
                        }),
                        radius: 1500.0,
                    },
                )]))
                .limit(5),
        )
        .await?;

    Ok(())
}
