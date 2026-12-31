package snippet

import (
	"context"

	"github.com/qdrant/go-client/qdrant"
)

func Main() {
	// @hide-start
	client, err := qdrant.NewClient(&qdrant.Config{
		Host: "localhost",
		Port: 6334,
	})
	if err != nil { panic(err) }
	// @hide-end

	// @block-start get-current-value
	collectionInfo, err := client.GetCollectionInfo(context.Background(), "{collection_name}")
	if err != nil { panic(err) }
	baseThreshold := collectionInfo.GetConfig().GetHnswConfig().GetFullScanThreshold()
	// @block-end get-current-value

	// @block-start update-collection
	client.UpdateCollection(context.Background(), &qdrant.UpdateCollection{
		CollectionName: "{collection_name}",
		HnswConfig: &qdrant.HnswConfigDiff{
			FullScanThreshold: qdrant.PtrOf(baseThreshold + 1),
		},
	})
	// @block-end update-collection
}
