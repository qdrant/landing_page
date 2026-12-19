```go
import (
	"context"

	"github.com/qdrant/go-client/qdrant"
)

client.Query(context.Background(), &qdrant.QueryPoints{
	CollectionName: "{collection_name}",
	Prefetch:       []*qdrant.PrefetchQuery{
		// Prefetches here
	},
	Query: &qdrant.Query{
		Variant: &qdrant.Query_Dbsf{
			Dbsf: &qdrant.Dbsf{Weights: []float32{0.7, 0.3}},
		},
	},
	Limit: qdrant.PtrOf(uint64(10)),
})
```
