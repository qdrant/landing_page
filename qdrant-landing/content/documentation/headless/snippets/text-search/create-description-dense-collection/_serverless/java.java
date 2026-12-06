package com.example.snippets_amalgamation;

import io.qdrant.client.QdrantServerlessClient;
import io.qdrant.client.grpc.serverless.ServerlessCollections.CollectionConfig;
import io.qdrant.client.grpc.serverless.ServerlessCollections.DenseVectorConfig;
import io.qdrant.client.grpc.serverless.ServerlessCollections.Distance;

public class Snippet {
  public static void run() throws Exception {
    QdrantServerlessClient client = new QdrantServerlessClient(QdrantServerlessClient.newGrpcClientBuilder("serverless.<region>.cloud.qdrant.io").withApiKey("<your-api-key>").build()); // @hide

    client
        .createCollectionAsync(
            "books",
            CollectionConfig.newBuilder()
                .putDenseVectors(
                    "description-dense",
                    DenseVectorConfig.newBuilder()
                        .setSize(384)
                        .setDistance(Distance.COSINE)
                        .build())
                .build())
        .get();
  }
}
