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
				Query: qdrant.NewQueryText(&qdrant.TextQuery{Query: "time travel"}),
				Using: qdrant.PtrOf("title"),
				Limit: qdrant.PtrOf(uint64(20)),
			},
			{
				Query: qdrant.NewQueryDense([]float32{0.01, 0.45, 0.67}),
				Using: qdrant.PtrOf("dense"),
				Limit: qdrant.PtrOf(uint64(20)),
			},
		},
		Query: qdrant.NewQueryRRF(&qdrant.Rrf{}),
		Limit: qdrant.PtrOf(uint64(10)),
	})
}
