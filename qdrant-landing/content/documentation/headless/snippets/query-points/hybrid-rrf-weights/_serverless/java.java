package com.example.snippets_amalgamation;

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
                                // .addPrefetch(...) <┐
                                // .addPrefetch(...) <┴─ Prefetches here
                                .setQuery(rrf(Rrf.newBuilder().addAllWeights(List.of(3.0f, 1.0f)).build()))
                                .build())
                        .get();
        }
}
