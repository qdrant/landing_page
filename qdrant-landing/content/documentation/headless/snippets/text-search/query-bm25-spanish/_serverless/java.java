package com.example.snippets_amalgamation;

import static io.qdrant.client.QueryFactory.nearest;
import static io.qdrant.client.ValueFactory.value;
import static io.qdrant.client.WithPayloadSelectorFactory.enable;

import io.qdrant.client.QdrantServerlessClient;
import io.qdrant.client.grpc.Points.*;

public class Snippet {
  public static void run() throws Exception {
    QdrantServerlessClient client = new QdrantServerlessClient(QdrantServerlessClient.newGrpcClientBuilder("serverless.<region>.cloud.qdrant.io").withApiKey("<your-api-key>").build()); // @hide

    client
        .queryAsync(
            QueryPoints.newBuilder()
                .setCollectionName("books")
                .setQuery(
                    nearest(
                        Document.newBuilder()
                            .setText("tiempo")
                            .setModel("qdrant/bm25")
                            .putOptions("language", value("spanish"))
                            .build()))
                .setUsing("title-bm25")
                .setLimit(10)
                .setWithPayload(enable(true))
                .build())
        .get();
  }
}
