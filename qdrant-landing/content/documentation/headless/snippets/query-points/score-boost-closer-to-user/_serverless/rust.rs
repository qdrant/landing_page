use qdrant_client::serverless::{
    DecayParamsExpressionBuilder, Expression, FormulaBuilder, GeoPoint, PrefetchQueryBuilder,
    QdrantServerless, QueryPointsBuilder,
};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    let _geo_boosted = client.query(
        QueryPointsBuilder::new("{collection_name}")
                .add_prefetch(
                    PrefetchQueryBuilder::default()
                        .query(vec![0.01, 0.45, 0.67])
                        .limit(100u64),
                )
                .query(
                    FormulaBuilder::new(Expression::sum_with([
                        Expression::score(),
                        Expression::exp_decay(
                            DecayParamsExpressionBuilder::new(Expression::geo_distance_with(
                                // Berlin
                                GeoPoint { lat: 52.504043, lon: 13.393236 },
                                "geo.location",
                            ))
                            .scale(5_000.0),
                        ),
                    ]))
                    // Munich
                    .add_default("geo.location", GeoPoint { lat: 48.137154, lon: 11.576124 }),
                )
                .limit(10),
        )
        .await?;

    Ok(())
}
