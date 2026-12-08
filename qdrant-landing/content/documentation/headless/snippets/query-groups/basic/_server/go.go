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

	client.QueryGroups(context.Background(), &qdrant.QueryPointGroups{
		CollectionName: "{collection_name}",
		Query:          qdrant.NewQuery(0.2, 0.1, 0.9, 0.7),
		GroupBy:        "document_id",
		Limit:          qdrant.PtrOf(uint64(4)),
		GroupSize:      qdrant.PtrOf(uint64(2)),
		WithPayload:    qdrant.NewWithPayload(true),
	})
}
