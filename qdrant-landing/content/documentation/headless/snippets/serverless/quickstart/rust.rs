// @block-start connect
use std::collections::HashMap;

use qdrant_client::serverless::{
    CollectionConfig, DenseVectorConfig, Distance, Document, Fusion, Payload, PointStruct,
    PrefetchQueryBuilder, QdrantServerless, Query, QueryPointsBuilder, StopwordsSet, TextIndex,
    Tokenizer, UpsertPointsBuilder,
};
use serde_json::json;

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io")
        .api_key("<your-api-key>")
        .build()?;
    // @block-end connect

    // @block-start create-collection
    if !client.collection_exists("menu").await? {
        client
            .create_collection(
                "menu",
                CollectionConfig::new()
                    .named_dense_vector("dense", DenseVectorConfig::new(384, Distance::Cosine))
                    .payload_index(
                        "description",
                        TextIndex::new()
                            .tokenizer(Tokenizer::Word)
                            .stopwords(StopwordsSet::new().languages(["english"]))
                            .bm25_scoring(),
                    ),
            )
            .await?;
    }
    // @block-end create-collection

    // @block-start ingest
    const MODEL: &str = "sentence-transformers/all-minilm-l6-v2";

    let menu = [
        ("Garden Salad", "Crisp romaine, cherry tomatoes, cucumber, and lemon vinaigrette", 9.0),
        ("Falafel Wrap", "Chickpea fritters with tahini, pickled turnip, and parsley", 11.5),
        ("Mushroom Risotto", "Arborio rice slow-cooked with porcini and parmesan", 16.0),
        ("Roasted Cauliflower", "Whole head charred with cumin, pomegranate, and herbs", 13.0),
        ("Caprese Salad", "Buffalo mozzarella, basil, and heirloom tomatoes with olive oil", 12.0),
        ("Lentil Soup", "Red lentils simmered with carrot, celery, and cumin", 8.0),
        ("Grilled Ribeye", "Twelve-ounce cut finished with herb butter", 32.0),
        ("Clam Chowder", "New England style, with potato, bacon, and thyme", 12.0),
        ("Roast Chicken", "Half bird with lemon, garlic, and pan drippings", 19.0),
        ("Seared Salmon", "Fillet with dill cream and charred lemon", 24.0),
        ("Tiramisu", "Espresso-soaked ladyfingers layered with mascarpone", 8.5),
    ];

    let mut points = Vec::new();
    for (idx, (name, description, price)) in menu.into_iter().enumerate() {
        points.push(PointStruct::new(
            idx as u64,
            HashMap::from([("dense".to_string(), Document::new(description, MODEL))]),
            Payload::try_from(json!({
                "name": name,
                "description": description,
                "price": price,
            }))?,
        ));
    }

    client
        .upsert_points(UpsertPointsBuilder::new("menu", points).wait(true))
        .await?;
    // @block-end ingest

    // @block-start semantic-search
    let results = client
        .query(
            QueryPointsBuilder::new("menu")
                .query(Query::new_nearest(Document::new("vegetarian dishes", MODEL)))
                .using("dense")
                .limit(3)
                .with_payload(true),
        )
        .await?;

    for hit in results.result {
        println!("{} {}", hit.payload["name"], hit.score);
    }
    // @block-end semantic-search

    // @block-start keyword-search
    let results = client
        .query(
            QueryPointsBuilder::new("menu")
                .query(Query::new_text("tahini"))
                .using("description")
                .limit(3)
                .with_payload(true),
        )
        .await?;

    for hit in results.result {
        println!("{} {}", hit.payload["name"], hit.score);
    }
    // @block-end keyword-search

    // @block-start hybrid-search
    let query = "a vegetarian dish with tahini";

    let results = client
        .query(
            QueryPointsBuilder::new("menu")
                .add_prefetch(
                    PrefetchQueryBuilder::default()
                        .query(Query::new_nearest(Document::new(query, MODEL)))
                        .using("dense")
                        .limit(10u64),
                )
                .add_prefetch(
                    PrefetchQueryBuilder::default()
                        .query(Query::new_text(query))
                        .using("description")
                        .limit(10u64),
                )
                .query(Query::new_fusion(Fusion::Rrf))
                .limit(3)
                .with_payload(true),
        )
        .await?;

    for hit in results.result {
        println!("{} {}", hit.payload["name"], hit.score);
    }
    // @block-end hybrid-search

    // @block-start delete-collection
    client.delete_collection("menu").await?;
    // @block-end delete-collection

    Ok(())
}
