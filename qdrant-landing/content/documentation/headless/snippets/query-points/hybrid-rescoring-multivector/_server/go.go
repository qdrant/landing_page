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
				Query: qdrant.NewQuery(0.01, 0.45, 0.67, 0.53),
				Limit: qdrant.PtrOf(uint64(100)),
			},
		},
		Query: qdrant.NewQueryMulti([][]float32{
			{0.1, 0.2, 0.32},
			{0.2, 0.1, 0.52},
			{0.8, 0.9, 0.93},
		}),
		Using: qdrant.PtrOf("colbert"),
		Limit: qdrant.PtrOf(uint64(10)),
	})
}
