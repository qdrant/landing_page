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
		DenseVectors: map[string]*serverless.DenseVectorConfig{
			"image": {Size: 4, Distance: serverless.Distance_DOT},
			"text":  {Size: 5, Distance: serverless.Distance_COSINE},
		},
		SparseVectors: map[string]*serverless.SparseVectorConfig{
			"text-sparse": {},
		},
	})
}
