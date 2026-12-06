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

	excludeFilter := qdrant.Filter{
		MustNot: []*qdrant.Condition{
			qdrant.NewMatch("author", "H.G. Wells"),
		},
	}

	client.Query(context.Background(), &qdrant.QueryPoints{
		CollectionName: "books",
		Query: qdrant.NewQueryDocument(&qdrant.Document{
			Model: "sentence-transformers/all-minilm-l6-v2",
			Text:  "time travel",
		}),
		Using:       qdrant.PtrOf("description-dense"),
		WithPayload: qdrant.NewWithPayload(true),
		Filter:      &excludeFilter,
	})

}
