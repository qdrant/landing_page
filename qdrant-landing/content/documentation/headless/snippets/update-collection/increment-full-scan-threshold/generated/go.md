```go
import (
	"context"

	"github.com/qdrant/go-client/qdrant"
)

collectionInfo, err := client.GetCollectionInfo(context.Background(), "{collection_name}")
if err != nil { panic(err) }
baseThreshold := collectionInfo.GetConfig().GetHnswConfig().GetFullScanThreshold()

client.UpdateCollection(context.Background(), &qdrant.UpdateCollection{
	CollectionName: "{collection_name}",
	HnswConfig: &qdrant.HnswConfigDiff{
		FullScanThreshold: qdrant.PtrOf(baseThreshold + 1),
	},
})
```
