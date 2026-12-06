use qdrant_client::serverless::{
    Expression, FormulaBuilder, PrefetchQueryBuilder, QdrantServerless, QueryPointsBuilder,
};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    let _capped_boost = client
        .query(
            QueryPointsBuilder::new("{collection_name}")
                .add_prefetch(
                    PrefetchQueryBuilder::default()
                        .query(vec![0.01, 0.45, 0.67])
                        .limit(100u64),
                )
                .query(FormulaBuilder::new(Expression::sum_with([
                    Expression::score(),
                    Expression::min_with([
                        // the boost can't exceed this value
                        Expression::constant(2.0),
                        Expression::mult_with([
                            Expression::constant(0.1),
                            Expression::variable("log_views"),
                        ]),
                    ]),
                ])))
                .limit(10),
        )
        .await?;

    Ok(())
}
