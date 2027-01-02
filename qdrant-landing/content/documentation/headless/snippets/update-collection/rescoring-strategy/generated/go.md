```go
import (
	"context"

	"github.com/qdrant/go-client/qdrant"
)

client.UpdateCollection(context.Background(), &qdrant.UpdateCollection{
	CollectionName:    "{collection_name}",
	RescoringStrategy: qdrant.RescoringStrategy_RescoringAuto.Enum(),
})
```
