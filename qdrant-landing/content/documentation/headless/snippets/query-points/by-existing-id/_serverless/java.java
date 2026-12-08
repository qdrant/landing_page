package com.example.snippets_amalgamation;

import static io.qdrant.client.QueryFactory.nearest;

import io.qdrant.client.QdrantServerlessClient;
import io.qdrant.client.grpc.Points.QueryPoints;
import java.util.UUID;

public class Snippet {
        public static void run() throws Exception {
                QdrantServerlessClient client = new QdrantServerlessClient(QdrantServerlessClient.newGrpcClientBuilder("serverless.<region>.cloud.qdrant.io").withApiKey("<your-api-key>").build()); // @hide

                client.queryAsync(QueryPoints.newBuilder()
                        .setCollectionName("{collection_name}")
                        .setQuery(nearest(UUID.fromString("43cf51e2-8777-4f52-bc74-c2cbde0c8b04")))
                        .build()).get();
        }
}
