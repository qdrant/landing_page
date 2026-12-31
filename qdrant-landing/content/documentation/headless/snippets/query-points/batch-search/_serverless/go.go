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

	filter := qdrant.Filter{
		Must: []*qdrant.Condition{
			qdrant.NewMatch("city", "London"),
		},
	}

	client.QueryBatch(context.Background(), &qdrant.QueryBatchPoints{
		CollectionName: "{collection_name}",
		QueryPoints: []*qdrant.QueryPoints{
			{
				CollectionName: "{collection_name}",
				Query:          qdrant.NewQuery(0.2, 0.1, 0.9, 0.7),
				Filter:         &filter,
				Limit:          qdrant.PtrOf(uint64(3)),
			},
			{
				CollectionName: "{collection_name}",
				Query:          qdrant.NewQuery(0.5, 0.3, 0.2, 0.3),
				Filter:         &filter,
				Limit:          qdrant.PtrOf(uint64(3)),
			},
		},
	})
}
