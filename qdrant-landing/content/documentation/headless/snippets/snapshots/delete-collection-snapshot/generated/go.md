```go
import (
	"context"

	"github.com/qdrant/go-client/qdrant"
)

client, err := qdrant.NewClient(&qdrant.Config{
	Host: "localhost",
	Port: 6334,
})

client.DeleteSnapshot(context.Background(), &qdrant.DeleteSnapshotRequest{CollectionName: "{collection_name}", SnapshotName: "{snapshot_name}"})
```
