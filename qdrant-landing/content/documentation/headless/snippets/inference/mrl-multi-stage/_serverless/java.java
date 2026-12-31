package com.example.snippets_amalgamation;

import static io.qdrant.client.QueryFactory.nearest;
import static io.qdrant.client.ValueFactory.value;

import io.grpc.Context;
import io.qdrant.client.QdrantServerlessClient;
import io.qdrant.client.RequestHeaders;
import io.qdrant.client.grpc.Points.Document;
import io.qdrant.client.grpc.Points.PrefetchQuery;
import io.qdrant.client.grpc.Points.QueryPoints;
import java.util.Map;

public class Snippet {
        public static void run() throws Exception {
                QdrantServerlessClient client = new QdrantServerlessClient(QdrantServerlessClient.newGrpcClientBuilder("serverless.<region>.cloud.qdrant.io").withApiKey("<your-api-key>").build()); // @hide

                Context ctx = RequestHeaders.withHeader(
                    Context.current(), "openai-api-key", "<YOUR_OPENAI_API_KEY>");

                ctx.call(() -> client
                    .queryAsync(
                        QueryPoints.newBuilder()
                            .setCollectionName("{collection_name}")
                            .addPrefetch(
                                PrefetchQuery.newBuilder()
                                    .setQuery(
                                        nearest(
                                            Document.newBuilder()
                                                .setModel("openai/text-embedding-3-small")
                                                .setText("How to bake cookies?")
                                                .putAllOptions(Map.of("mrl", value(64)))
                                                .build()))
                                    .setUsing("small")
                                    .setLimit(1000)
                                    .build())
                            .setQuery(
                                nearest(
                                    Document.newBuilder()
                                        .setModel("openai/text-embedding-3-small")
                                        .setText("How to bake cookies?")
                                        .build()))
                            .setUsing("large")
                            .setLimit(10)
                            .build())
                    .get());
        }
}
