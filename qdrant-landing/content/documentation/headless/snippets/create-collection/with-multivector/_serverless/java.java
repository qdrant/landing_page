package com.example.snippets_amalgamation;

import io.qdrant.client.QdrantServerlessClient;
import io.qdrant.client.grpc.serverless.ServerlessCollections.DenseVectorConfig;
import io.qdrant.client.grpc.serverless.ServerlessCollections.Distance;

public class Snippet {
        public static void run() throws Exception {
                QdrantServerlessClient client = new QdrantServerlessClient(QdrantServerlessClient.newGrpcClientBuilder("serverless.<region>.cloud.qdrant.io").withApiKey("<your-api-key>").build()); // @hide

                client
                    .createCollectionAsync(
                        "{collection_name}",
                        DenseVectorConfig.newBuilder()
                            .setSize(128)
                            .setDistance(Distance.COSINE)
                            .setMultivector(true)
                            .build())
                    .get();
        }
}
