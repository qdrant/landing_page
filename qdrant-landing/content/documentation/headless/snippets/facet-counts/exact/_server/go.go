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
	if err != nil {
		panic(err)
	}
	// @hide-end

	res, err := client.Facet(context.Background(), &qdrant.FacetCounts{
		CollectionName: "{collection_name}",
		Key:            "size",
		Exact:          qdrant.PtrOf(true),
	})

	if err != nil { panic(err) } // @hide
	_ = res // @hide
}
