```go
import (
	"context"

	"github.com/qdrant/go-client/qdrant"
	"github.com/qdrant/go-client/qdrant/serverless"
)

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
```
