package snippet

import (
	"context"

	"github.com/qdrant/go-client/qdrant"
	"github.com/qdrant/go-client/qdrant/serverless"
)

func Main() {
	// @hide-start
	client, err := serverless.NewClient(&qdrant.Config{
		Host:   "serverless.<region>.cloud.qdrant.io",
		APIKey: "<your-api-key>",
	})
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
					qdrant.NewExpressionMin(&qdrant.MinExpression{
						Min: []*qdrant.Expression{
							qdrant.NewExpressionConstant(2.0), // the boost can't exceed this value
							qdrant.NewExpressionMult(&qdrant.MultExpression{
								Mult: []*qdrant.Expression{
									qdrant.NewExpressionConstant(0.1),
									qdrant.NewExpressionVariable("log_views"),
								},
							}),
						},
					}),
				},
			}),
		}),
	})
}
