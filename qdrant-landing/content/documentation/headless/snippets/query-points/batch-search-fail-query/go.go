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

	client.QueryBatch(context.Background(), &qdrant.QueryBatchPoints{
		CollectionName: "{collection_name}",
		QueryPoints: []*qdrant.QueryPoints{
			{
				CollectionName: "{collection_name}",
				Query:          qdrant.NewQuery(0.2, 0.1, 0.9, 0.7),
				Limit:          qdrant.PtrOf(uint64(3)),
			},
			{
				CollectionName: "{collection_name}",
				Query:          qdrant.NewQueryID(qdrant.NewIDNum(99999)),
				Limit:          qdrant.PtrOf(uint64(3)),
			},
		},
		OnError: qdrant.BatchErrorMode_FailQuery.Enum(),
	})
}
