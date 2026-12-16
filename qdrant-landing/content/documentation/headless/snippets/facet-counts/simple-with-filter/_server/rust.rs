use qdrant_client::qdrant::{Condition, FacetCountsBuilder, Filter};
use qdrant_client::Qdrant;

pub async fn main() -> anyhow::Result<()> {
    let client = Qdrant::from_url("http://localhost:6334").build()?; // @hide

    client
        .facet(
            FacetCountsBuilder::new("{collection_name}", "size").filter(Filter::must([
                Condition::matches("color", "red".to_string()),
            ])),
        )
        .await?;

    Ok(())
}
