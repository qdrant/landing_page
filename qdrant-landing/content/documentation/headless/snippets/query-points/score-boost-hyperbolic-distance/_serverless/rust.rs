use qdrant_client::serverless::{
    Expression, FormulaBuilder, PrefetchQueryBuilder, QdrantServerless, QueryPointsBuilder,
};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    let _geodesic = client
        .query(
            QueryPointsBuilder::new("{collection_name}")
                .add_prefetch(
                    PrefetchQueryBuilder::default()
                        // the sign of the first element is flipped
                        .query(vec![-1.118, 0.3, 0.4])
                        .limit(100u64),
                )
                .query(FormulaBuilder::new(Expression::neg(Expression::acosh(
                    Expression::neg(Expression::score()),
                ))))
                .limit(10),
        )
        .await?;

    Ok(())
}
