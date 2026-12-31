use qdrant_client::serverless::{QdrantServerless, QueryPointsBuilder, VectorInput};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    let res = client.query(
        QueryPointsBuilder::new("{collection_name}")
            .query(VectorInput::new_multi(
                vec![
                    vec![-0.013,  0.020, -0.007, -0.111],
                    vec![-0.030, -0.055,  0.001,  0.072],
                    vec![-0.041,  0.014, -0.032, -0.062],
                ]
            ))
    ).await?;

    _ = res; // @hide
    Ok(())
}
