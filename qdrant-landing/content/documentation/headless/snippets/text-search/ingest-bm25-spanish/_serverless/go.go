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
		CollectionName: "books",
		Points: []*qdrant.PointStruct{
			{
				Id: qdrant.NewIDNum(1),
				Vectors: qdrant.NewVectorsMap(map[string]*qdrant.Vector{
					"title-bm25": qdrant.NewVectorDocument(&qdrant.Document{
						Model:   "qdrant/bm25",
						Text:    "La Máquina del Tiempo",
						Options: qdrant.NewValueMap(map[string]any{"language": "spanish"}),
					}),
				}),
				Payload: qdrant.NewValueMap(map[string]any{
					"title":  "La Máquina del Tiempo",
					"author": "H.G. Wells",
					"isbn":   "9788411486880",
				}),
			},
		},
	})
}
