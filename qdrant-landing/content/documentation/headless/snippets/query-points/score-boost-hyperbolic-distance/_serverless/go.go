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
				// the sign of the first element is flipped
				Query: qdrant.NewQuery(-1.118, 0.3, 0.4),
				Limit: qdrant.PtrOf(uint64(100)),
			},
		},
		Query: qdrant.NewQueryFormula(&qdrant.Formula{
			Expression: qdrant.NewExpressionNeg(
				qdrant.NewExpressionAcosh(
					qdrant.NewExpressionNeg(qdrant.NewExpressionVariable("$score")),
				),
			),
		}),
	})
}
