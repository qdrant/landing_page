package snippet

import (
	"context"

	"github.com/qdrant/go-client/qdrant"
)

func Main() {
	// @hide-start
	client, err := qdrant.NewClient(&qdrant.Config{
		Host: "localhost",
		Port: 6334,
	})
	if err != nil { panic(err) }
	// @hide-end

	client.UpdateCollection(context.Background(), &qdrant.UpdateCollection{
		CollectionName: "{collection_name}",
		HnswConfig: &qdrant.HnswConfigDiff{
			IndexingAlgorithm: qdrant.IndexingAlgorithm_IndexingAlgorithmHnsw.Enum(),
		},
	})
}
