package snippet

// @block-start create-tenant-collection
import (
	"context"

	"github.com/qdrant/go-client/qdrant"
	"github.com/qdrant/go-client/qdrant/serverless"
)

func Main() {
	// @hide-start
	client, err := serverless.NewClient(&qdrant.Config{
		Host:   "serverless.<region>.cloud.qdrant.io",
		APIKey: "<your-api-key>",
	})
	if err != nil {
		panic(err)
	}
	// @hide-end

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
	// @block-end create-tenant-collection

	// @block-start query-tenant-collection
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
	// @block-end query-tenant-collection
	_ = results // @hide
}
