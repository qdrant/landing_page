package com.example.snippets_amalgamation;

import static io.qdrant.client.QueryFactory.text;
import static io.qdrant.client.WithPayloadSelectorFactory.enable;

import io.qdrant.client.QdrantClient;
import io.qdrant.client.QdrantGrpcClient;
import io.qdrant.client.grpc.Points.QueryPoints;

public class Snippet {
  public static void run() throws Exception {
    QdrantClient client =
        new QdrantClient(QdrantGrpcClient.newBuilder("localhost", 6334, false).build()); // @hide

    client
        .queryAsync(
            QueryPoints.newBuilder()
                .setCollectionName("books")
                .setQuery(text("time travel"))
                .setUsing("title")
                .setLimit(10)
                .setWithPayload(enable(true))
                .build())
        .get();
  }
}
