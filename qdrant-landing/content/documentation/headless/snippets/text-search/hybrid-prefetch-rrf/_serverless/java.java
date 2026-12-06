package com.example.snippets_amalgamation;

import static io.qdrant.client.QueryFactory.nearest;
import static io.qdrant.client.WithPayloadSelectorFactory.enable;

import io.qdrant.client.QdrantServerlessClient;
import io.qdrant.client.grpc.Points.*;

public class Snippet {
  public static void run() throws Exception {
    QdrantServerlessClient client = new QdrantServerlessClient(QdrantServerlessClient.newGrpcClientBuilder("serverless.<region>.cloud.qdrant.io").withApiKey("<your-api-key>").build()); // @hide

    PrefetchQuery densePrefetch =
        PrefetchQuery.newBuilder()
            .setUsing("description-dense")
            .setScoreThreshold(0.5f)
            .setQuery(
                nearest(
                    Document.newBuilder()
                        .setText("time travel")
                        .setModel("sentence-transformers/all-minilm-l6-v2")
                        .build()))
            .build();

    PrefetchQuery bm25Prefetch =
        PrefetchQuery.newBuilder()
            .setUsing("title")
            .setQuery(
                Query.newBuilder()
                    .setText(TextQuery.newBuilder().setQuery("time travel").build())
                    .build())
            .build();

    client
        .queryAsync(
            QueryPoints.newBuilder()
                .setCollectionName("books")
                .addPrefetch(densePrefetch)
                .addPrefetch(bm25Prefetch)
                .setQuery(Query.newBuilder().setFusion(Fusion.RRF).build())
                .setLimit(10)
                .setWithPayload(enable(true))
                .build())
        .get();
  }
}
