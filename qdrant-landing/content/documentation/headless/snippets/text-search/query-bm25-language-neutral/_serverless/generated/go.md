```go
import (
	"context"

	"github.com/qdrant/go-client/qdrant"
	"github.com/qdrant/go-client/qdrant/serverless"
)

client.Query(context.Background(), &qdrant.QueryPoints{
	CollectionName: "books",
	Query: qdrant.NewQueryDocument(&qdrant.Document{
		Model: "qdrant/bm25",
		Text:  "Mieville",
		Options: qdrant.NewValueMap(map[string]any{
			"stemmer":       map[string]any{"type": "none"},
			"stopwords":     map[string]any{},
			"tokenizer":     "multilingual",
			"ascii_folding": true,
		}),
	}),
	Using:       qdrant.PtrOf("author-bm25"),
	WithPayload: qdrant.NewWithPayload(true),
	Limit:       qdrant.PtrOf(uint64(10)),
})
```
