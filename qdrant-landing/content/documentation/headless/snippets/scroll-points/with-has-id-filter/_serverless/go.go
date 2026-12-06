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

	client.Scroll(context.Background(), &qdrant.ScrollPoints{
		CollectionName: "{collection_name}",
		Filter: &qdrant.Filter{
			Must: []*qdrant.Condition{
				qdrant.NewHasID(
					qdrant.NewIDNum(1),
					qdrant.NewIDNum(3),
					qdrant.NewIDNum(5),
					qdrant.NewIDNum(7),
					qdrant.NewIDNum(9),
					qdrant.NewIDNum(11),
				),
			},
		},
	})
}
