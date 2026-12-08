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

	client.OverwritePayload(context.Background(), &qdrant.SetPayloadPoints{
		CollectionName: "{collection_name}",
		Payload: qdrant.NewValueMap(
			map[string]any{"property1": "string", "property2": "string"}),
		PointsSelector: qdrant.NewPointsSelector(
			qdrant.NewIDNum(0),
			qdrant.NewIDNum(3),
			qdrant.NewIDNum(10),
		),
	})
}
