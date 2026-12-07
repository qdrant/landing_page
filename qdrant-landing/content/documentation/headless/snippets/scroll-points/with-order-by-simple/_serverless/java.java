package com.example.snippets_amalgamation;

import io.qdrant.client.QdrantServerlessClient;
import io.qdrant.client.grpc.Points.OrderBy;
import io.qdrant.client.grpc.Points.ScrollPoints;

public class Snippet {
        public static void run() throws Exception {
                QdrantServerlessClient client = new QdrantServerlessClient(QdrantServerlessClient.newGrpcClientBuilder("serverless.<region>.cloud.qdrant.io").withApiKey("<your-api-key>").build()); // @hide

                client.scrollAsync(ScrollPoints.newBuilder()
                  .setCollectionName("{collection_name}")
                  .setLimit(15)
                  .setOrderBy(OrderBy.newBuilder().setKey("timestamp").build())
                  .build()).get();
        }
}
