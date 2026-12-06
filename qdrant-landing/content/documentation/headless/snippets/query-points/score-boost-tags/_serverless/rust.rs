use qdrant_client::serverless::{
    Condition, Expression, FormulaBuilder, PrefetchQueryBuilder, QdrantServerless,
    QueryPointsBuilder,
};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    let _tag_boosted = client.query(
        QueryPointsBuilder::new("{collection_name}")
            .add_prefetch(PrefetchQueryBuilder::default()
                .query(vec![0.01, 0.45, 0.67])
                .limit(100u64)
            )
            .query(FormulaBuilder::new(Expression::sum_with([
                Expression::score(),
                Expression::mult_with([
                    Expression::constant(0.5),
                    Expression::condition(Condition::matches("tag", ["h1", "h2", "h3", "h4"])),
                ]),
                Expression::mult_with([
                    Expression::constant(0.25),
                    Expression::condition(Condition::matches("tag", ["p", "li"])),
                ]),
            ])))
            .limit(10)
        ).await?;

    Ok(())
}
