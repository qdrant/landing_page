package com.example.snippets_amalgamation;

import static io.qdrant.client.QueryFactory.nearest;
import static io.qdrant.client.QueryFactory.text;

import io.qdrant.client.QdrantClient;
import io.qdrant.client.QdrantGrpcClient;
import io.qdrant.client.grpc.Points.PrefetchQuery;
import io.qdrant.client.grpc.Points.QueryPoints;

public class Snippet {
  public static void run() throws Exception {
    QdrantClient client =
        new QdrantClient(QdrantGrpcClient.newBuilder("localhost", 6334, false).build()); // @hide

    client
        .queryAsync(
            QueryPoints.newBuilder()
                .setCollectionName("{collection_name}")
                .addPrefetch(
                    PrefetchQuery.newBuilder()
                        .setQuery(nearest(0.01f, 0.45f, 0.67f))
                        .setUsing("dense")
                        .setLimit(100)
                        .build())
                .setQuery(text("time travel"))
                .setUsing("title")
                .setLimit(10)
                .build())
        .get();
  }
}
