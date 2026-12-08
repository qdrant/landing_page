```go
import (
	"context"

	"github.com/qdrant/go-client/qdrant"
	"github.com/qdrant/go-client/qdrant/serverless"
)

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
```
