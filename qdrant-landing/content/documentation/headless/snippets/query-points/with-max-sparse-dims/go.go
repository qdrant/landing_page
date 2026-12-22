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
		Query: qdrant.NewQuerySparse(
			[]uint32{1, 3, 5, 7, 9, 11, 13, 15},
			[]float32{0.1, 0.9, 0.3, 0.7, 0.2, 0.8, 0.4, 0.6}),
		Using: qdrant.PtrOf("text"),
		Params: &qdrant.SearchParams{
			MaxSparseDims: qdrant.PtrOf(uint64(4)),
		},
		Limit: qdrant.PtrOf(uint64(10)),
	})
}
