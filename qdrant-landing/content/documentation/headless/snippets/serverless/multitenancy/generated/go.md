```go
import (
	"context"

	"github.com/qdrant/go-client/qdrant"
	"github.com/qdrant/go-client/qdrant/serverless"
)

tenantID := "acme"

client.CreateCollection(context.Background(), "tenant-"+tenantID, &serverless.CollectionConfig{
	DenseVectors: serverless.NewDenseVectors(&serverless.DenseVectorConfig{
		Size:     384,
		Distance: serverless.Distance_COSINE,
	}),
})

results, err := client.Query(context.Background(), &qdrant.QueryPoints{
	CollectionName: "tenant-" + tenantID,
	Query: qdrant.NewQueryDocument(&qdrant.Document{
		Text:  "quarterly report",
		Model: "sentence-transformers/all-minilm-l6-v2",
	}),
	Limit: qdrant.PtrOf(uint64(10)),
})
if err != nil {
	panic(err)
}
```
