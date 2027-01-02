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
	hnswConfig := collectionInfo.GetConfig().GetHnswConfig()

	// If ef_construct isn't set, it's derived from indexing_effort, which defaults to medium
	baseEf := hnswConfig.GetEfConstruct()
	if hnswConfig.EfConstruct == nil {
		switch hnswConfig.GetIndexingEffort() {
		case qdrant.IndexingEffort_IndexingEffortLow:
			baseEf = 64
		case qdrant.IndexingEffort_IndexingEffortHigh:
			baseEf = 200
		case qdrant.IndexingEffort_IndexingEffortXHigh:
			baseEf = 400
		default:
			baseEf = 100
		}
	}
	// @block-end get-current-value

	// @block-start update-collection
	client.UpdateCollection(context.Background(), &qdrant.UpdateCollection{
		CollectionName: "{collection_name}",
		HnswConfig: &qdrant.HnswConfigDiff{
			EfConstruct: qdrant.PtrOf(baseEf + 1),
		},
	})
	// @block-end update-collection
}
