use qdrant_client::serverless::{
    DecayParamsExpressionBuilder, Expression, FormulaBuilder, PrefetchQueryBuilder,
    QdrantServerless, QueryPointsBuilder,
};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    let _time_boosted = client.query(
        QueryPointsBuilder::new("{collection_name}")
                .add_prefetch(
                    PrefetchQueryBuilder::default()
                        .query(vec![0.1, 0.45, 0.67]) // <-- dense vector
                        .limit(50u64),
                )
                .query(
                    FormulaBuilder::new(Expression::sum_with([ //  the final score = score + exp_decay(target_time - x_time)
                        Expression::score(),
                        Expression::exp_decay(
                            DecayParamsExpressionBuilder::new(Expression::datetime_key("update_time")) // payload key
                                .target(Expression::datetime("YYYY-MM-DDT00:00:00Z"))
                                .midpoint(0.5)
                                .scale(86400.0), // 1 day in seconds
                        ),
                    ]))
                )
        )
        .await?;

    Ok(())
}
