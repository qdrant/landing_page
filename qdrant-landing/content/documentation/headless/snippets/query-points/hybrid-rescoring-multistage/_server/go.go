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
				Prefetch: []*qdrant.PrefetchQuery{
					{
						Query: qdrant.NewQuery(1, 23, 45, 67),
						Using: qdrant.PtrOf("mrl_byte"),
						Limit: qdrant.PtrOf(uint64(1000)),
					},
				},
				Query: qdrant.NewQuery(0.01, 0.45, 0.67),
				Limit: qdrant.PtrOf(uint64(100)),
				Using: qdrant.PtrOf("full"),
			},
		},
		Query: qdrant.NewQueryMulti([][]float32{
			{0.17, 0.23, 0.52},
			{0.22, 0.11, 0.63},
			{0.86, 0.93, 0.12},
		}),
		Using: qdrant.PtrOf("colbert"),
		Limit: qdrant.PtrOf(uint64(10)),
	})
}
