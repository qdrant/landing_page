package com.example.snippets_amalgamation;

// @block-start create-tenant-collection
import static io.qdrant.client.QueryFactory.nearest;
import static io.qdrant.client.WithPayloadSelectorFactory.enable;

import io.qdrant.client.QdrantServerlessClient;
import io.qdrant.client.grpc.Points.Document;
import io.qdrant.client.grpc.Points.QueryPoints;
import io.qdrant.client.grpc.Points.ScoredPoint;
import io.qdrant.client.grpc.serverless.ServerlessCollections.DenseVectorConfig;
import io.qdrant.client.grpc.serverless.ServerlessCollections.Distance;
import java.util.List;

public class Snippet {
    public static void run() throws Exception {
        QdrantServerlessClient client = new QdrantServerlessClient(QdrantServerlessClient.newGrpcClientBuilder("serverless.<region>.cloud.qdrant.io").withApiKey("<your-api-key>").build()); // @hide

        String tenantId = "acme";

        client
            .createCollectionAsync(
                "tenant-" + tenantId,
                DenseVectorConfig.newBuilder().setSize(384).setDistance(Distance.COSINE).build())
            .get();
        // @block-end create-tenant-collection

        // @block-start query-tenant-collection
        List<ScoredPoint> results =
            client
                .queryAsync(
                    QueryPoints.newBuilder()
                        .setCollectionName("tenant-" + tenantId)
                        .setQuery(
                            nearest(
                                Document.newBuilder()
                                    .setText("quarterly report")
                                    .setModel("sentence-transformers/all-minilm-l6-v2")
                                    .build()))
                        .setLimit(10)
                        .setWithPayload(enable(true))
                        .build())
                .get();
        // @block-end query-tenant-collection
    }
}
