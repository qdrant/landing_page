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

	strict := &qdrant.QueryPoints{
		CollectionName: "books",
		Query:          qdrant.NewQueryDocument(&qdrant.Document{Model: "sentence-transformers/all-minilm-l6-v2", Text: "time travel"}),
		Using:          qdrant.PtrOf("description-dense"),
		WithPayload:    qdrant.NewWithPayload(true),
		Filter:         &qdrant.Filter{Must: []*qdrant.Condition{qdrant.NewMatchText("title", "time travel")}},
	}

	relaxed := &qdrant.QueryPoints{
		CollectionName: "books",
		Query:          qdrant.NewQueryDocument(&qdrant.Document{Model: "sentence-transformers/all-minilm-l6-v2", Text: "time travel"}),
		Using:          qdrant.PtrOf("description-dense"),
		WithPayload:    qdrant.NewWithPayload(true),
		Filter:         &qdrant.Filter{Must: []*qdrant.Condition{qdrant.NewMatchTextAny("title", "time travel")}},
	}

	vectorOnly := &qdrant.QueryPoints{
		CollectionName: "books",
		Query:          qdrant.NewQueryDocument(&qdrant.Document{Model: "sentence-transformers/all-minilm-l6-v2", Text: "time travel"}),
		Using:          qdrant.PtrOf("description-dense"),
		WithPayload:    qdrant.NewWithPayload(true),
	}

	client.QueryBatch(context.Background(), &qdrant.QueryBatchPoints{
		CollectionName: "books",
		QueryPoints:    []*qdrant.QueryPoints{strict, relaxed, vectorOnly},
	})
}
