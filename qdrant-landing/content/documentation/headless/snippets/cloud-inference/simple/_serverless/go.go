package snippet

import (
	"context"
	"fmt"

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

	defer client.Close() // @hide

	client.Upsert(context.Background(), &qdrant.UpsertPoints{
		CollectionName: "<your-collection>",
		Points: []*qdrant.PointStruct{
			{
				Id: qdrant.NewIDNum(1),
				Vectors: qdrant.NewVectorsDocument(&qdrant.Document{
					Text:  "Recipe for baking chocolate chip cookies",
					Model: "<the-model-to-use>",
				}),
				Payload: qdrant.NewValueMap(map[string]any{
					"topic": "cooking",
					"type":  "dessert",
				}),
			},
		},
	})

	result, err := client.Query(context.Background(), &qdrant.QueryPoints{
		CollectionName: "<your-collection>",
		Query: qdrant.NewQueryDocument(&qdrant.Document{
			Text:  "How to bake cookies?",
			Model: "<the-model-to-use>",
		}),
	})
	if err != nil {
		panic(err)
	}

	fmt.Println(result)
}
