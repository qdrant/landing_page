package com.example.snippets_amalgamation;

import static io.qdrant.client.QueryFactory.nearest;
import static io.qdrant.client.QueryFactory.rrf;

import io.qdrant.client.QdrantServerlessClient;
import io.qdrant.client.grpc.Points.PrefetchQuery;
import io.qdrant.client.grpc.Points.QueryPoints;
import io.qdrant.client.grpc.Points.Rrf;
import java.util.List;

public class Snippet {
        public static void run() throws Exception {
                QdrantServerlessClient client = new QdrantServerlessClient(QdrantServerlessClient.newGrpcClientBuilder("serverless.<region>.cloud.qdrant.io").withApiKey("<your-api-key>").build()); // @hide

                client
                    .queryAsync(
                        QueryPoints.newBuilder()
                            .setCollectionName("{collection_name}")
                            .addPrefetch(
                                PrefetchQuery.newBuilder()
                                    .setQuery(nearest(List.of(0.22f, 0.8f), List.of(1, 42)))
                                    .setUsing("sparse")
                                    .setLimit(20)
                                    .build())
                            .addPrefetch(
                                PrefetchQuery.newBuilder()
                                    .setQuery(nearest(0.01f, 0.45f, 0.67f))
                                    .setUsing("dense")
                                    .setLimit(20)
                                    .build())
                            .setQuery(rrf(Rrf.newBuilder().build()))
                            .setLimit(10)
                            .build())
                    .get();
        }
}
