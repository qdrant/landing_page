use qdrant_client::serverless::{Document, QdrantServerless, Query, QueryPointsBuilder};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    client
        .query(
            QueryPointsBuilder::new("books")
                .query(Query::new_nearest(Document::new(
                    "time travel",
                    "prithivida/splade_pp_en_v1",
                )))
                .using("title-splade")
                .limit(10)
                .with_payload(true)
                .build(),
        )
        .await?;

    Ok(())
}
