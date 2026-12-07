```go
import (
	"context"

	"github.com/qdrant/go-client/qdrant"
	"github.com/qdrant/go-client/qdrant/serverless"
)

client.Query(context.Background(), &qdrant.QueryPoints{
	CollectionName: "{collection_name}",
	Query: qdrant.NewQueryDocument(&qdrant.Document{
		Model: "qdrant/bm25",
		Text:  "How to bake cookies?",
	}),
	Using: qdrant.PtrOf("my-bm25-vector"),
})
```
