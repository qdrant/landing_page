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
		CollectionName: "books",
		Query: qdrant.NewQueryDocument(&qdrant.Document{
			Model:   "qdrant/bm25",
			Text:    "村上春樹",
			Options: qdrant.NewValueMap(map[string]any{"tokenizer": "multilingual"}),
		}),
		Using:       qdrant.PtrOf("author-bm25"),
		WithPayload: qdrant.NewWithPayload(true),
		Limit:       qdrant.PtrOf(uint64(10)),
	})

}
