package snippet

import (
	"context"

	"github.com/qdrant/go-client/qdrant"
)

func Main() {
	// @hide-start
	client, err := qdrant.NewClient(&qdrant.Config{
		Host: "localhost",
		Port: 6334,
	})

	if err != nil { panic(err) }
	// @hide-end

	client.Query(context.Background(), &qdrant.QueryPoints{
		CollectionName: "{collection_name}",
		Prefetch:       []*qdrant.PrefetchQuery{
			// Prefetches here
		},
		Query: &qdrant.Query{
			Variant: &qdrant.Query_Dbsf{
				Dbsf: &qdrant.Dbsf{Weights: []float32{0.7, 0.3}},
			},
		},
		Limit: qdrant.PtrOf(uint64(10)),
	})
}
