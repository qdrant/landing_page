```go
import (
	"context"

	"github.com/qdrant/go-client/qdrant"
	"github.com/qdrant/go-client/qdrant/serverless"
)

client.CreateCollection(context.Background(), "books", &serverless.CollectionConfig{
	DenseVectors: map[string]*serverless.DenseVectorConfig{
		"description-dense": {Size: 384, Distance: serverless.Distance_COSINE},
	},
})
```
