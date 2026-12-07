use qdrant_client::serverless::QdrantServerless;


pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    client.delete_collection("{collection_name}").await?;

    Ok(())
}
