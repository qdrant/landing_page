```go
import (
	"context"

	"github.com/qdrant/go-client/qdrant"
	"github.com/qdrant/go-client/qdrant/serverless"
)

res, err := client.Facet(context.Background(), &qdrant.FacetCounts{
	CollectionName: "{collection_name}",
	Key:            "size",
	Filter: &qdrant.Filter{
		Must: []*qdrant.Condition{
			qdrant.NewMatch("color", "red"),
		},
	},
})
```
