package snippet

import (
	"context"

	"github.com/qdrant/go-client/qdrant"
)

func Main() {
	client, err := qdrant.NewClient(&qdrant.Config{
		Host: "localhost",
		Port: 6334,
	})

	if err != nil { panic(err) } // @hide

	client.DeleteSnapshot(context.Background(), &qdrant.DeleteSnapshotRequest{CollectionName: "{collection_name}", SnapshotName: "{snapshot_name}"})
}
