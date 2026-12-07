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

	client.UpdateVectors(context.Background(), &qdrant.UpdatePointVectors{
		CollectionName: "{collection_name}",
		Points: []*qdrant.PointVectors{
			{
				Id: qdrant.NewIDNum(1),
				Vectors: qdrant.NewVectorsMap(map[string]*qdrant.Vector{
					"image": qdrant.NewVector(0.1, 0.2, 0.3, 0.4),
				}),
			},
			{
				Id: qdrant.NewIDNum(2),
				Vectors: qdrant.NewVectorsMap(map[string]*qdrant.Vector{
					"text": qdrant.NewVector(0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2),
				}),
			},
		},
	})
}
