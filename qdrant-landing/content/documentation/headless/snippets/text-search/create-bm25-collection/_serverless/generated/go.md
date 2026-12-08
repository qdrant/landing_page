```go
import (
	"context"

	"github.com/qdrant/go-client/qdrant"
	"github.com/qdrant/go-client/qdrant/serverless"
)

client.CreateCollection(context.Background(), "books", &serverless.CollectionConfig{
	SparseVectors: map[string]*serverless.SparseVectorConfig{
		"title-bm25": {UseIdf: true},
	},
})
```
