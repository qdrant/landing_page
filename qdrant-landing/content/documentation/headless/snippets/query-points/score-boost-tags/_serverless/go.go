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
	            Query: qdrant.NewQuery(0.01, 0.45, 0.67),
	        },
	    },
	    Query: qdrant.NewQueryFormula(&qdrant.Formula{
	        Expression: qdrant.NewExpressionSum(&qdrant.SumExpression{
	            Sum: []*qdrant.Expression{
	                qdrant.NewExpressionVariable("$score"),
	                qdrant.NewExpressionMult(&qdrant.MultExpression{
	                    Mult: []*qdrant.Expression{
	                        qdrant.NewExpressionConstant(0.5),
	                        qdrant.NewExpressionCondition(qdrant.NewMatchKeywords("tag", "h1", "h2", "h3", "h4")),
	                    },
	                }),
	                qdrant.NewExpressionMult(&qdrant.MultExpression{
	                    Mult: []*qdrant.Expression{
	                        qdrant.NewExpressionConstant(0.25),
	                        qdrant.NewExpressionCondition(qdrant.NewMatchKeywords("tag", "p", "li")),
	                    },
	                }),
	            },
	        }),
	    }),
	})
}
