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
				Id: qdrant.NewIDNum(uint64(1)),
				Vectors: qdrant.NewVectorsMap(map[string]*qdrant.Vector{
					"description-dense": qdrant.NewVectorDocument(&qdrant.Document{
						Model: "sentence-transformers/all-minilm-l6-v2",
						Text:  "A Victorian scientist builds a device to travel far into the future and observes the dim trajectories of humanity. He discovers evolutionary divergence and the consequences of class division. Wells's novella established time travel as a vehicle for social commentary.",
					}),
				}),
				Payload: qdrant.NewValueMap(map[string]any{
					"title":  "The Time Machine",
					"author": "H.G. Wells",
					"isbn":   "9780553213515",
				}),
			},
		},
	})

}
