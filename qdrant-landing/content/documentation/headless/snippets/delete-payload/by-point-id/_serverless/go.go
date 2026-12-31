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

	client.DeletePayload(context.Background(), &qdrant.DeletePayloadPoints{
		CollectionName: "{collection_name}",
		Keys:           []string{"color", "price"},
		PointsSelector: qdrant.NewPointsSelector(
			qdrant.NewIDNum(0),
			qdrant.NewIDNum(3),
			qdrant.NewIDNum(100),
		),
	})
}
