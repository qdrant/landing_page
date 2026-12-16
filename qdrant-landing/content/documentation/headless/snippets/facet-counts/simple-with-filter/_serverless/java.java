package com.example.snippets_amalgamation;

import static io.qdrant.client.ConditionFactory.matchKeyword;

import io.qdrant.client.QdrantServerlessClient;
import io.qdrant.client.grpc.Common.Filter;
import io.qdrant.client.grpc.Points;

public class Snippet {
        public static void run() throws Exception {
                QdrantServerlessClient client = new QdrantServerlessClient(QdrantServerlessClient.newGrpcClientBuilder("serverless.<region>.cloud.qdrant.io").withApiKey("<your-api-key>").build()); // @hide

                client
                    .facetAsync(
                        Points.FacetCounts.newBuilder()
                            .setCollectionName("{collection_name}")
                            .setKey("size")
                            .setFilter(Filter.newBuilder().addMust(matchKeyword("color", "red")).build())
                            .build())
                    .get();
        }
}
