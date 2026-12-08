package com.example.snippets_amalgamation;

import static io.qdrant.client.QueryFactory.nearest;

import io.qdrant.client.QdrantClient;
import io.qdrant.client.QdrantGrpcClient;
import io.qdrant.client.grpc.Points.PrefetchQuery;
import io.qdrant.client.grpc.Points.QueryPoints;

public class Snippet {
        public static void run() throws Exception {
                QdrantClient client =
                    new QdrantClient(QdrantGrpcClient.newBuilder("localhost", 6334, false).build());

                client
                    .queryAsync(
                        QueryPoints.newBuilder()
                            .setCollectionName("{collection_name}")
                            .addPrefetch(
                                PrefetchQuery.newBuilder()
                                    .setQuery(nearest(0.01f, 0.45f, 0.67f, 0.53f)) // <-- dense vector
                                    .setLimit(100)
                                    .build())
                            .setQuery(
                                nearest(
                                    new float[][] {
                                        {0.1f, 0.2f, 0.32f}, // <─┐
                                        {0.2f, 0.1f, 0.52f}, // < ├─ multi-vector
                                        {0.8f, 0.9f, 0.93f}  // < ┘
                                    }))
                            .setUsing("colbert")
                            .setLimit(10)
                            .build())
                    .get();
        }
}
