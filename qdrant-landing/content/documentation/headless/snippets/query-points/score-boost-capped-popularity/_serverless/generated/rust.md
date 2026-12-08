```rust
use qdrant_client::serverless::{
    Expression, FormulaBuilder, PrefetchQueryBuilder, QdrantServerless, QueryPointsBuilder,
};

let _capped_boost = client
    .query(
        QueryPointsBuilder::new("{collection_name}")
            .add_prefetch(
                PrefetchQueryBuilder::default()
                    .query(vec![0.1, 0.45, 0.67])
                    .limit(50u64),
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
            ]))),
    )
    .await?;
```
