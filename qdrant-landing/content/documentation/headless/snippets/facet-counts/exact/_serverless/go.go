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

	res, err := client.Facet(context.Background(), &qdrant.FacetCounts{
		CollectionName: "{collection_name}",
		Key:            "size",
		Exact:          qdrant.PtrOf(true),
	})

	if err != nil { panic(err) } // @hide
	_ = res // @hide
}
