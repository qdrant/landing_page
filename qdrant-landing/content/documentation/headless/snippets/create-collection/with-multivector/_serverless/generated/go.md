```go
import (
	"context"

	"github.com/qdrant/go-client/qdrant"
	"github.com/qdrant/go-client/qdrant/serverless"
)

client.CreateCollection(context.Background(), "{collection_name}", &serverless.CollectionConfig{
	DenseVectors: serverless.NewDenseVectors(&serverless.DenseVectorConfig{
		Size:        128,
		Distance:    serverless.Distance_COSINE,
		Multivector: true,
	}),
})
```
