package com.example.snippets_amalgamation;

import io.qdrant.client.QdrantServerlessClient;
import io.qdrant.client.grpc.Points.FacetCounts;

public class Snippet {
        public static void run() throws Exception {
                QdrantServerlessClient client = new QdrantServerlessClient(QdrantServerlessClient.newGrpcClientBuilder("serverless.<region>.cloud.qdrant.io").withApiKey("<your-api-key>").build()); // @hide

                client
                    .facetAsync(
                        FacetCounts.newBuilder()
                            .setCollectionName("{collection_name}")
                            .setKey("size")
                            .setExact(true)
                            .build())
                    .get();
        }
}
