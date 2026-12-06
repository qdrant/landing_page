package com.example.snippets_amalgamation;

import static io.qdrant.client.ConditionFactory.*;
import static io.qdrant.client.QueryFactory.nearest;
import static io.qdrant.client.WithPayloadSelectorFactory.enable;

import io.qdrant.client.QdrantServerlessClient;
import io.qdrant.client.grpc.Common.Filter;
import io.qdrant.client.grpc.Points.*;

public class Snippet {
  public static void run() throws Exception {
    QdrantServerlessClient client = new QdrantServerlessClient(QdrantServerlessClient.newGrpcClientBuilder("serverless.<region>.cloud.qdrant.io").withApiKey("<your-api-key>").build()); // @hide

    Filter filter =
        Filter.newBuilder()
            .addShould(matchKeyword("author", "Larry Niven"))
            .addShould(matchKeyword("author", "Jerry Pournelle"))
            .build();

    client
        .queryAsync(
            QueryPoints.newBuilder()
                .setCollectionName("books")
                .setQuery(
                    nearest(
                        Document.newBuilder()
                            .setText("space opera")
                            .setModel("sentence-transformers/all-minilm-l6-v2")
                            .build()))
                .setUsing("description-dense")
                .setFilter(filter)
                .setWithPayload(enable(true))
                .build())
        .get();
  }
}
