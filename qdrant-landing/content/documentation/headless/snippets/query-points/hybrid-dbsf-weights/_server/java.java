package com.example.snippets_amalgamation;

import io.qdrant.client.QdrantClient;
import io.qdrant.client.QdrantGrpcClient;
import io.qdrant.client.grpc.Points.Dbsf;
import io.qdrant.client.grpc.Points.Query;
import io.qdrant.client.grpc.Points.QueryPoints;
import java.util.List;

public class Snippet {
        public static void run() throws Exception {
                // @hide-start
                QdrantClient client =
                    new QdrantClient(QdrantGrpcClient.newBuilder("localhost", 6334, false).build());
                // @hide-end

                client
                        .queryAsync(
                        QueryPoints.newBuilder()
                                .setCollectionName("{collection_name}")
                                // .addPrefetch(...) <┐
                                // .addPrefetch(...) <┴─ Prefetches here
                                .setQuery(
                                        Query.newBuilder()
                                                .setDbsf(Dbsf.newBuilder().addAllWeights(List.of(0.7f, 0.3f)).build())
                                                .build())
                                .setLimit(10)
                                .build())
                        .get();
        }
}
