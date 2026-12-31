package com.example.snippets_amalgamation;

import static io.qdrant.client.QueryFactory.nearest;

import io.qdrant.client.QdrantServerlessClient;
import io.qdrant.client.grpc.Points.QueryPoints;
import io.qdrant.client.grpc.Points.SearchParams;
import java.util.List;

public class Snippet {
        public static void run() throws Exception {
                QdrantServerlessClient client = new QdrantServerlessClient(QdrantServerlessClient.newGrpcClientBuilder("serverless.<region>.cloud.qdrant.io").withApiKey("<your-api-key>").build()); // @hide

                client.queryAsync(
                        QueryPoints.newBuilder()
                                .setCollectionName("{collection_name}")
                                .setQuery(nearest(
                                        List.of(0.1f, 0.9f, 0.3f, 0.7f, 0.2f, 0.8f, 0.4f, 0.6f),
                                        List.of(1, 3, 5, 7, 9, 11, 13, 15)))
                                .setUsing("text")
                                .setParams(SearchParams.newBuilder().setMaxSparseDims(4).build())
                                .setLimit(10)
                                .build())
                        .get();
        }
}
