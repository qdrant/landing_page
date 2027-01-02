package com.example.snippets_amalgamation;

import static io.qdrant.client.QueryFactory.nearest;
import static io.qdrant.client.QueryFactory.rrf;

import io.qdrant.client.QdrantClient;
import io.qdrant.client.QdrantGrpcClient;
import io.qdrant.client.grpc.Points.PrefetchQuery;
import io.qdrant.client.grpc.Points.Query;
import io.qdrant.client.grpc.Points.QueryPoints;
import io.qdrant.client.grpc.Points.Rrf;
import io.qdrant.client.grpc.Points.TextQuery;
import io.qdrant.client.grpc.Points.WithPrefetchScoresSelector;
import java.util.List;

public class Snippet {
        public static void run() throws Exception {
                // @hide-start
                QdrantClient client = new QdrantClient(QdrantGrpcClient.newBuilder("localhost", 6334, false).build());
                // @hide-end

                client.queryAsync(
                    QueryPoints.newBuilder()
                    .setCollectionName("{collection_name}")
                    .addPrefetch(PrefetchQuery.newBuilder()
                      .setQuery(Query.newBuilder().setText(TextQuery.newBuilder().setQuery("time travel")).build())
                      .setUsing("title")
                      .setLimit(20)
                      .build())
                    .addPrefetch(PrefetchQuery.newBuilder()
                      .setQuery(nearest(List.of(0.01f, 0.45f, 0.67f)))
                      .setUsing("dense")
                      .setLimit(20)
                      .build())
                    .setQuery(rrf(Rrf.newBuilder().build()))
                    .setWithPrefetchScores(WithPrefetchScoresSelector.newBuilder().setEnable(true).build())
                    .setLimit(10)
                    .build())
                  .get();
        }
}
