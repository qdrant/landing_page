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

	ctx := qdrant.WithHeader(context.Background(), "openai-api-key", "<YOUR_OPENAI_API_KEY>")

	client.Upsert(ctx, &qdrant.UpsertPoints{
		CollectionName: "{collection_name}",
		Points: []*qdrant.PointStruct{
			{
				Id: qdrant.NewIDNum(uint64(1)),
				Vectors: qdrant.NewVectorsMap(map[string]*qdrant.Vector{
					"large": qdrant.NewVectorDocument(&qdrant.Document{
						Model: "openai/text-embedding-3-small",
						Text:  "Recipe for baking chocolate chip cookies",
					}),
					"small": qdrant.NewVectorDocument(&qdrant.Document{
						Model: "openai/text-embedding-3-small",
						Text:  "Recipe for baking chocolate chip cookies",
						Options: qdrant.NewValueMap(map[string]any{
							"mrl": 64,
						}),
					}),
				}),
			},
		},
	})
}
