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

	client.Query(context.Background(), &qdrant.QueryPoints{
		CollectionName: "{collection_name}",
		Query: qdrant.NewQueryMMR(
			qdrant.NewVectorInput(0.01, 0.45, 0.67),
			&qdrant.Mmr{
				Diversity:       qdrant.PtrOf(float32(0.5)), // 0.0 - relevance; 1.0 - diversity
				CandidatesLimit: qdrant.PtrOf(uint32(100)),  // num of candidates to preselect
			}),
		Limit: qdrant.PtrOf(uint64(10)),
	})
}
