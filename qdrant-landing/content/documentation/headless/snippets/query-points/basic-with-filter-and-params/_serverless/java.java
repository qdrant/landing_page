package com.example.snippets_amalgamation;

import static io.qdrant.client.ConditionFactory.matchKeyword;
import static io.qdrant.client.QueryFactory.nearest;

import io.qdrant.client.QdrantServerlessClient;
import io.qdrant.client.grpc.Common.Filter;
import io.qdrant.client.grpc.Points.QueryPoints;

public class Snippet {
        public static void run() throws Exception {
                QdrantServerlessClient client = new QdrantServerlessClient(QdrantServerlessClient.newGrpcClientBuilder("serverless.<region>.cloud.qdrant.io").withApiKey("<your-api-key>").build()); // @hide

                client.queryAsync(QueryPoints.newBuilder()
                        .setCollectionName("{collection_name}")
                        .setQuery(nearest(0.2f, 0.1f, 0.9f, 0.7f))
                        .setFilter(Filter.newBuilder().addMust(matchKeyword("city", "London")).build())
                        .setLimit(3)
                        .build()).get();
        }
}
