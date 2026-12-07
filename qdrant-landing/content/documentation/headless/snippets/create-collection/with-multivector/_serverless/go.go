package snippet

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

	client.CreateCollection(context.Background(), "{collection_name}", &serverless.CollectionConfig{
		DenseVectors: serverless.NewDenseVectors(&serverless.DenseVectorConfig{
			Size:        128,
			Distance:    serverless.Distance_COSINE,
			Multivector: true,
		}),
	})
}
