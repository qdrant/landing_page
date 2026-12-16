package com.example.snippets_amalgamation;

import io.qdrant.client.QdrantClient;
import io.qdrant.client.QdrantGrpcClient;
import io.qdrant.client.grpc.Points.FacetCounts;

public class Snippet {
        public static void run() throws Exception {
                QdrantClient client = new QdrantClient(QdrantGrpcClient.newBuilder("localhost", 6334, false).build()); // @hide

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
