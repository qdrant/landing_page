```go
import (
	"context"

	"github.com/qdrant/go-client/qdrant"
	"github.com/qdrant/go-client/qdrant/serverless"
)

tenantID := "acme"

_, err = client.CreateCollection(context.Background(), "tenant-"+tenantID, &serverless.CollectionConfig{
	DenseVectors: serverless.NewDenseVectors(&serverless.DenseVectorConfig{
		Size:     384,
		Distance: serverless.Distance_COSINE,
	}),
})
if err != nil {
	panic(err)
}

results, err := client.Query(context.Background(), &qdrant.QueryPoints{
	CollectionName: "tenant-" + tenantID,
	Query: qdrant.NewQueryDocument(&qdrant.Document{
		Text:  "quarterly report",
		Model: "sentence-transformers/all-minilm-l6-v2",
	}),
	Limit:       qdrant.PtrOf(uint64(10)),
	WithPayload: qdrant.NewWithPayload(true),
})
if err != nil {
	panic(err)
}
```
