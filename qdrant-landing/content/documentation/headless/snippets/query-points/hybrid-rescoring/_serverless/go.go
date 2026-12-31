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
				Query: qdrant.NewQuery(1, 23, 45, 67),
				Using: qdrant.PtrOf("mrl_small"),
				Limit: qdrant.PtrOf(uint64(1000)),
			},
		},
		Query: qdrant.NewQuery(0.01, 0.299, 0.45, 0.67),
		Using: qdrant.PtrOf("full"),
		Limit: qdrant.PtrOf(uint64(10)),
	})
}
