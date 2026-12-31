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

	client.UpdateBatch(context.Background(), &qdrant.UpdateBatchPoints{
		CollectionName: "{collection_name}",
		Operations: []*qdrant.PointsUpdateOperation{
			qdrant.NewPointsUpdateUpsert(&qdrant.PointsUpdateOperation_PointStructList{
				Points: []*qdrant.PointStruct{
					{
						Id:      qdrant.NewIDNum(1),
						Vectors: qdrant.NewVectors(1.0, 2.0, 3.0, 4.0),
					},
				},
			}),
			qdrant.NewPointsUpdateUpdateVectors(&qdrant.PointsUpdateOperation_UpdateVectors{
				Points: []*qdrant.PointVectors{
					{
						Id:      qdrant.NewIDNum(1),
						Vectors: qdrant.NewVectors(1.0, 2.0, 3.0, 4.0),
					},
				},
			}),
			qdrant.NewPointsUpdateDeleteVectors(&qdrant.PointsUpdateOperation_DeleteVectors{
				PointsSelector: qdrant.NewPointsSelector(qdrant.NewIDNum(1)),
				Vectors:        &qdrant.VectorsSelector{Names: []string{""}},
			}),
			qdrant.NewPointsUpdateOverwritePayload(&qdrant.PointsUpdateOperation_OverwritePayload{
				PointsSelector: qdrant.NewPointsSelector(qdrant.NewIDNum(1)),
				Payload:        qdrant.NewValueMap(map[string]any{"test_payload": 1}),
			}),
			qdrant.NewPointsUpdateSetPayload(&qdrant.PointsUpdateOperation_SetPayload{
				PointsSelector: qdrant.NewPointsSelector(qdrant.NewIDNum(1)),
				Payload: qdrant.NewValueMap(map[string]any{
					"test_payload_2": 2,
					"test_payload_3": 3,
				}),
			}),
			qdrant.NewPointsUpdateDeletePayload(&qdrant.PointsUpdateOperation_DeletePayload{
				PointsSelector: qdrant.NewPointsSelector(qdrant.NewIDNum(1)),
				Keys:           []string{"test_payload_2"},
			}),
			qdrant.NewPointsUpdateClearPayload(&qdrant.PointsUpdateOperation_ClearPayload{
				Points: qdrant.NewPointsSelector(qdrant.NewIDNum(1)),
			}),
			qdrant.NewPointsUpdateDeletePoints(&qdrant.PointsUpdateOperation_DeletePoints{
				Points: qdrant.NewPointsSelector(qdrant.NewIDNum(1)),
			}),
		},
	})
}
