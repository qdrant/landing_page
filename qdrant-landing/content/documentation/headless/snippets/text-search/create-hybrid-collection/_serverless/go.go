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

	client.CreateCollection(context.Background(), "books", &serverless.CollectionConfig{
		DenseVectors: map[string]*serverless.DenseVectorConfig{
			"description-dense": {Size: 384, Distance: serverless.Distance_COSINE},
		},
		PayloadIndexes: map[string]*serverless.PayloadIndexConfig{
			"title": serverless.NewPayloadIndexConfigText(&serverless.TextIndex{
				Tokenizer:      serverless.Tokenizer_WORD.Enum(),
				PhraseMatching: qdrant.PtrOf(true),
				Scoring: &serverless.TextScoringParams{
					Type: serverless.TextScoringType_BM25.Enum(),
				},
			}),
			"author": serverless.NewPayloadIndexConfigKeyword(nil),
		},
	})
}
