```go
import (
	"context"

	"github.com/qdrant/go-client/qdrant"
	"github.com/qdrant/go-client/qdrant/serverless"
)

client.DeletePayload(context.Background(), &qdrant.DeletePayloadPoints{
	CollectionName: "{collection_name}",
	Keys:           []string{"color", "price"},
	PointsSelector: qdrant.NewPointsSelector(
		qdrant.NewIDNum(0),
		qdrant.NewIDNum(3),
		qdrant.NewIDNum(100),
	),
})
```
