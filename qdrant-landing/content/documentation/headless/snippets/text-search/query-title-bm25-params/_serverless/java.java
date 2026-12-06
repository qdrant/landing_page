package com.example.snippets_amalgamation;

import static io.qdrant.client.WithPayloadSelectorFactory.enable;

import io.qdrant.client.QdrantServerlessClient;
import io.qdrant.client.grpc.Points.Bm25Params;
import io.qdrant.client.grpc.Points.Query;
import io.qdrant.client.grpc.Points.QueryPoints;
import io.qdrant.client.grpc.Points.TextQuery;

public class Snippet {
  public static void run() throws Exception {
    QdrantServerlessClient client = new QdrantServerlessClient(QdrantServerlessClient.newGrpcClientBuilder("serverless.<region>.cloud.qdrant.io").withApiKey("<your-api-key>").build()); // @hide

    client
        .queryAsync(
            QueryPoints.newBuilder()
                .setCollectionName("books")
                .setQuery(
                    Query.newBuilder()
                        .setText(
                            TextQuery.newBuilder()
                                .setQuery("time travel")
                                .setBm25(Bm25Params.newBuilder().setK(1.5f).setB(0.5f).build())
                                .build())
                        .build())
                .setUsing("title")
                .setLimit(10)
                .setWithPayload(enable(true))
                .build())
        .get();
  }
}
