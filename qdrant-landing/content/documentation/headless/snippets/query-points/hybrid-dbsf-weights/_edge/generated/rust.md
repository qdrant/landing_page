```rust
use qdrant_edge::*;
use qdrant_edge::external::ordered_float::OrderedFloat;

let results = edge_shard.query(
    QueryRequestBuilder::new(10)
        // .add_prefetch(...)  <┐
        // .add_prefetch(...)  <┴─ 2+ prefetches here
        .query(ScoringQuery::Fusion(Fusion::Dbsf {
            weights: Some(vec![OrderedFloat(0.7f32), OrderedFloat(0.3f32)]),
        }))
        .build(),
)?;
```
