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

	client.Upsert(context.Background(), &qdrant.UpsertPoints{
		CollectionName: "{collection_name}",
		Points: []*qdrant.PointStruct{
			{
				Id: qdrant.NewIDNum(uint64(1)),
				Vectors: qdrant.NewVectorsMap(map[string]*qdrant.Vector{
					"image": qdrant.NewVectorImage(&qdrant.Image{
						Model: "jinaai/jina-clip-v2",
						Image: qdrant.NewValueString("https://qdrant.tech/example.png"),
						Options: qdrant.NewValueMap(map[string]any{
							"jina-api-key": "<YOUR_JINAAI_API_KEY>",
							"dimensions":   512,
						}),
					}),
					"text": qdrant.NewVectorDocument(&qdrant.Document{
						Model: "sentence-transformers/all-minilm-l6-v2",
						Text:  "Mars, the red planet",
					}),
					"my-bm25-vector": qdrant.NewVectorDocument(&qdrant.Document{
						Model: "qdrant/bm25",
						Text:  "Recipe for baking chocolate chip cookies",
					}),
				}),
			},
		},
	})
}
