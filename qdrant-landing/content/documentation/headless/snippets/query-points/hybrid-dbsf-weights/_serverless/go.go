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
		Prefetch:       []*qdrant.PrefetchQuery{
			// 2+ prefetches here
		},
		Query: qdrant.NewQueryDBSF(
			&qdrant.Dbsf{
				Weights: []float32{0.7, 0.3},
			}),
		Limit: qdrant.PtrOf(uint64(10)),
	})
}
