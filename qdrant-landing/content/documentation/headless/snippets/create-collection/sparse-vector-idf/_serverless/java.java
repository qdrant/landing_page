package com.example.snippets_amalgamation;

import io.qdrant.client.QdrantServerlessClient;
import io.qdrant.client.grpc.serverless.ServerlessCollections.CollectionConfig;
import io.qdrant.client.grpc.serverless.ServerlessCollections.SparseVectorConfig;

public class Snippet {
        public static void run() throws Exception {
                QdrantServerlessClient client = new QdrantServerlessClient(QdrantServerlessClient.newGrpcClientBuilder("serverless.<region>.cloud.qdrant.io").withApiKey("<your-api-key>").build()); // @hide

                client
                    .createCollectionAsync(
                        "{collection_name}",
                        CollectionConfig.newBuilder()
                            .putSparseVectors("text", SparseVectorConfig.newBuilder().setUseIdf(true).build())
                            .build())
                    .get();
        }
}
