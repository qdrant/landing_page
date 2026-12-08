package snippet

import (
	"context"

	"github.com/qdrant/go-client/qdrant"
)

func Main() {
	client, err := qdrant.NewClient(&qdrant.Config{
		Host: "localhost",
		Port: 6334,
	})

	// @hide-start
	if err != nil {
		panic(err)
	}
	// @hide-end

	client.Query(context.Background(), &qdrant.QueryPoints{
		CollectionName: "{collection_name}",
		Prefetch: []*qdrant.PrefetchQuery{
			{
				Query: qdrant.NewQuery(0.1, 0.45, 0.67), // <-- dense vector
				Limit: qdrant.PtrOf(uint64(50)),
			},
		},
		Query: qdrant.NewQueryFormula(&qdrant.Formula{
			Expression: qdrant.NewExpressionSum(&qdrant.SumExpression{
				Sum: []*qdrant.Expression{
					qdrant.NewExpressionVariable("$score"),
					qdrant.NewExpressionGaussDecay(&qdrant.DecayParamsExpression{
						X: qdrant.NewExpressionGeoDistance(&qdrant.GeoDistance{
							Origin: &qdrant.GeoPoint{
								Lat: 52.504043,
								Lon: 13.393236,
							}, // Berlin
							To: "geo.location",
						}),
						Scale: qdrant.PtrOf(float32(5000)), // 5km
					}),
				},
			}),
			Defaults: qdrant.NewValueMap(map[string]any{
				"geo.location": map[string]any{
					"lat": 48.137154,
					"lon": 11.576124,
				}, // Munich
			}),
		}),
	})
}
