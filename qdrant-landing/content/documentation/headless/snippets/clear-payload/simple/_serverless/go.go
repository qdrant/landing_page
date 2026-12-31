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

	client.ClearPayload(context.Background(), &qdrant.ClearPayloadPoints{
		CollectionName: "{collection_name}",
		Points: qdrant.NewPointsSelector(
			qdrant.NewIDNum(0),
			qdrant.NewIDNum(3),
			qdrant.NewIDNum(100),
		),
	})
}
