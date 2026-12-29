```go
import (
	"context"

	"github.com/qdrant/go-client/qdrant"
	"github.com/qdrant/go-client/qdrant/serverless"
)

client.Query(context.Background(), &qdrant.QueryPoints{
	CollectionName: "{collection_name}",
	Prefetch:       []*qdrant.PrefetchQuery{
		// 2+ prefetches here
	},
	Query: qdrant.NewQueryDBSF(
		&qdrant.Dbsf{
			Weights: []float32{0.7, 0.3},
		}),
	Limit: qdrant.PtrOf(uint64(10)),
})
```
