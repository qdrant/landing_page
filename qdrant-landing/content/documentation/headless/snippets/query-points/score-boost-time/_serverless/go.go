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
	            Sum: []*qdrant.Expression{ //  the final score = score + exp_decay(target_time - x_time)
	                qdrant.NewExpressionVariable("$score"), 
	                qdrant.NewExpressionExpDecay(&qdrant.DecayParamsExpression{
	                    X: qdrant.NewExpressionDatetimeKey("update_time"), // payload key
	                    Target: qdrant.NewExpressionDatetime("YYYY-MM-DDT00:00:00Z"), // current datetime
	                    Scale:  qdrant.PtrOf(float32(86400)), // 1 day in seconds
	                    Midpoint: qdrant.PtrOf(float32(0.5)),
	                }),
	            },
	        }),
	    }),
	})
}
