package snippet

// @block-start connect
import (
	"context"
	"fmt"

	"github.com/qdrant/go-client/qdrant"
	"github.com/qdrant/go-client/qdrant/serverless"
)

func Main() {
	client, err := serverless.NewClient(&qdrant.Config{
		Host:   "serverless.<region>.cloud.qdrant.io",
		APIKey: "<your-api-key>",
	})
	if err != nil {
		panic(err)
	}
	// @block-end connect

	// @block-start create-collection
	exists, err := client.CollectionExists(context.Background(), "menu")
	if err != nil {
		panic(err)
	}

	if !exists {
		_, err = client.CreateCollection(context.Background(), "menu", &serverless.CollectionConfig{
			DenseVectors: map[string]*serverless.DenseVectorConfig{
				"dense": {Size: 384, Distance: serverless.Distance_COSINE},
			},
			PayloadIndexes: map[string]*serverless.PayloadIndexConfig{
				"description": serverless.NewPayloadIndexConfigText(&serverless.TextIndex{
					Tokenizer: serverless.Tokenizer_WORD.Enum(),
					Stopwords: &serverless.StopwordsSet{Languages: []string{"english"}},
					Scoring:   &serverless.TextScoringParams{Type: serverless.TextScoringType_BM25.Enum()},
				}),
			},
		})
		if err != nil {
			panic(err)
		}
	}
	// @block-end create-collection

	// @block-start ingest
	const model = "sentence-transformers/all-minilm-l6-v2"

	menu := []struct {
		Name        string
		Description string
		Price       float64
	}{
		{"Garden Salad", "Crisp romaine, cherry tomatoes, cucumber, and lemon vinaigrette", 9.0},
		{"Falafel Wrap", "Chickpea fritters with tahini, pickled turnip, and parsley", 11.5},
		{"Mushroom Risotto", "Arborio rice slow-cooked with porcini and parmesan", 16.0},
		{"Roasted Cauliflower", "Whole head charred with cumin, pomegranate, and herbs", 13.0},
		{"Caprese Salad", "Buffalo mozzarella, basil, and heirloom tomatoes with olive oil", 12.0},
		{"Lentil Soup", "Red lentils simmered with carrot, celery, and cumin", 8.0},
		{"Grilled Ribeye", "Twelve-ounce cut finished with herb butter", 32.0},
		{"Clam Chowder", "New England style, with potato, bacon, and thyme", 12.0},
		{"Roast Chicken", "Half bird with lemon, garlic, and pan drippings", 19.0},
		{"Seared Salmon", "Fillet with dill cream and charred lemon", 24.0},
		{"Tiramisu", "Espresso-soaked ladyfingers layered with mascarpone", 8.5},
	}

	points := make([]*qdrant.PointStruct, 0, len(menu))
	for idx, item := range menu {
		points = append(points, &qdrant.PointStruct{
			Id: qdrant.NewIDNum(uint64(idx)),
			Vectors: qdrant.NewVectorsMap(map[string]*qdrant.Vector{
				"dense": qdrant.NewVectorDocument(&qdrant.Document{Text: item.Description, Model: model}),
			}),
			Payload: qdrant.NewValueMap(map[string]any{
				"name":        item.Name,
				"description": item.Description,
				"price":       item.Price,
			}),
		})
	}

	_, err = client.Upsert(context.Background(), &qdrant.UpsertPoints{
		CollectionName: "menu",
		Points:         points,
		Wait:           qdrant.PtrOf(true),
	})
	if err != nil {
		panic(err)
	}
	// @block-end ingest

	// @block-start semantic-search
	results, err := client.Query(context.Background(), &qdrant.QueryPoints{
		CollectionName: "menu",
		Query:          qdrant.NewQueryDocument(&qdrant.Document{Text: "vegetarian dishes", Model: model}),
		Using:          qdrant.PtrOf("dense"),
		Limit:          qdrant.PtrOf(uint64(3)),
		WithPayload:    qdrant.NewWithPayload(true),
	})
	if err != nil {
		panic(err)
	}

	for _, hit := range results {
		fmt.Println(hit.Payload["name"].GetStringValue(), hit.Score)
	}
	// @block-end semantic-search

	// @block-start keyword-search
	results, err = client.Query(context.Background(), &qdrant.QueryPoints{
		CollectionName: "menu",
		Query:          qdrant.NewQueryText(&qdrant.TextQuery{Query: "tahini"}),
		Using:          qdrant.PtrOf("description"),
		Limit:          qdrant.PtrOf(uint64(3)),
		WithPayload:    qdrant.NewWithPayload(true),
	})
	if err != nil {
		panic(err)
	}

	for _, hit := range results {
		fmt.Println(hit.Payload["name"].GetStringValue(), hit.Score)
	}
	// @block-end keyword-search

	// @block-start hybrid-search
	query := "a vegetarian dish with tahini"

	results, err = client.Query(context.Background(), &qdrant.QueryPoints{
		CollectionName: "menu",
		Prefetch: []*qdrant.PrefetchQuery{
			{
				Query: qdrant.NewQueryDocument(&qdrant.Document{Text: query, Model: model}),
				Using: qdrant.PtrOf("dense"),
				Limit: qdrant.PtrOf(uint64(10)),
			},
			{
				Query: qdrant.NewQueryText(&qdrant.TextQuery{Query: query}),
				Using: qdrant.PtrOf("description"),
				Limit: qdrant.PtrOf(uint64(10)),
			},
		},
		Query:       qdrant.NewQueryFusion(qdrant.Fusion_RRF),
		Limit:       qdrant.PtrOf(uint64(3)),
		WithPayload: qdrant.NewWithPayload(true),
	})
	if err != nil {
		panic(err)
	}

	for _, hit := range results {
		fmt.Println(hit.Payload["name"].GetStringValue(), hit.Score)
	}
	// @block-end hybrid-search

	// @block-start delete-collection
	_, err = client.DeleteCollection(context.Background(), "menu")
	if err != nil {
		panic(err)
	}
	// @block-end delete-collection
}
