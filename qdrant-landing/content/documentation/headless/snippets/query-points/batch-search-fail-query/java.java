package com.example.snippets_amalgamation;

import static io.qdrant.client.QueryFactory.nearest;

import io.qdrant.client.QdrantClient;
import io.qdrant.client.QdrantGrpcClient;
import io.qdrant.client.grpc.Points.BatchErrorMode;
import io.qdrant.client.grpc.Points.QueryPoints;
import java.util.List;

public class Snippet {
        public static void run() throws Exception {
                // @hide-start
                QdrantClient client =
                    new QdrantClient(QdrantGrpcClient.newBuilder("localhost", 6334, false).build());
                // @hide-end

                List<QueryPoints> searches = List.of(
                        QueryPoints.newBuilder()
                                .setQuery(nearest(0.2f, 0.1f, 0.9f, 0.7f))
                                .setLimit(3)
                                .build(),
                        QueryPoints.newBuilder()
                                .setQuery(nearest(99999L))
                                .setLimit(3)
                                .build());

                client.queryBatchAsync("{collection_name}", searches, null, BatchErrorMode.FailQuery, null).get();
        }
}
