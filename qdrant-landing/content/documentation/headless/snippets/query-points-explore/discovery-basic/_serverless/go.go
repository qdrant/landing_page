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
	    Query: qdrant.NewQueryDiscover(&qdrant.DiscoverInput{
	        Target: qdrant.NewVectorInput(0.2, 0.1, 0.9, 0.7),
	        Context: &qdrant.ContextInput{
	            Pairs: []*qdrant.ContextInputPair{
	                {
	                    Positive: qdrant.NewVectorInputID(qdrant.NewIDNum(100)),
	                    Negative: qdrant.NewVectorInputID(qdrant.NewIDNum(718)),
	                },
	                {
	                    Positive: qdrant.NewVectorInputID(qdrant.NewIDNum(200)),
	                    Negative: qdrant.NewVectorInputID(qdrant.NewIDNum(300)),
	                },
	            },
	        },
	    }),
	})
}
