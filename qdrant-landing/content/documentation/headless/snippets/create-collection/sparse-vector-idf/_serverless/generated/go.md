```go
import (
	"context"

	"github.com/qdrant/go-client/qdrant"
	"github.com/qdrant/go-client/qdrant/serverless"
)

client.CreateCollection(context.Background(), "{collection_name}", &serverless.CollectionConfig{
	SparseVectors: map[string]*serverless.SparseVectorConfig{
		"text": {UseIdf: true},
	},
})
```
