package com.example.snippets_amalgamation;

import io.qdrant.client.QdrantServerlessClient;
import io.qdrant.client.grpc.serverless.ServerlessCollections.CollectionConfig;
import io.qdrant.client.grpc.serverless.ServerlessCollections.DenseVectorConfig;
import io.qdrant.client.grpc.serverless.ServerlessCollections.Distance;
import io.qdrant.client.grpc.serverless.ServerlessCollections.SparseVectorConfig;

public class Snippet {
        public static void run() throws Exception {
                QdrantServerlessClient client = new QdrantServerlessClient(QdrantServerlessClient.newGrpcClientBuilder("serverless.<region>.cloud.qdrant.io").withApiKey("<your-api-key>").build()); // @hide

                client
                    .createCollectionAsync(
                        "{collection_name}",
                        CollectionConfig.newBuilder()
                            .putDenseVectors(
                                "image",
                                DenseVectorConfig.newBuilder()
                                    .setSize(4)
                                    .setDistance(Distance.DOT)
                                    .build())
                            .putDenseVectors(
                                "text",
                                DenseVectorConfig.newBuilder()
                                    .setSize(5)
                                    .setDistance(Distance.COSINE)
                                    .build())
                            .putSparseVectors("text-sparse", SparseVectorConfig.getDefaultInstance())
                            .build())
                    .get();
        }
}
