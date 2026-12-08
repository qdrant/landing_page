package snippet

import (
	"context"

	"github.com/qdrant/go-client/qdrant"
)

func Main() {
	// @hide-start
	client, err := qdrant.NewClient(&qdrant.Config{
		Host:   "xyz-example.qdrant.io",
		Port:   6334,
		APIKey: "<paste-your-api-key-here>",
		UseTLS: true,
	})

	if err != nil {
		panic(err)
	}
	// @hide-end

	client.Upsert(context.Background(), &qdrant.UpsertPoints{
		CollectionName: "{collection_name}",
		Points: []*qdrant.PointStruct{
			{
				Id: qdrant.NewIDNum(1),
				Vectors: qdrant.NewVectorsMap(map[string]*qdrant.Vector{
					"my-bm25-vector": qdrant.NewVectorDocument(&qdrant.Document{
						Model: "qdrant/bm25",
						Text:  "Recipe for baking chocolate chip cookies",
					}),
				}),
			},
		},
	})
}
