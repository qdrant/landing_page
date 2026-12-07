package com.example.snippets_amalgamation;

import static io.qdrant.client.ConditionFactory.matchKeyword;

import io.qdrant.client.QdrantServerlessClient;
import io.qdrant.client.grpc.Common.Filter;

public class Snippet {
        public static void run() throws Exception {
                QdrantServerlessClient client = new QdrantServerlessClient(QdrantServerlessClient.newGrpcClientBuilder("serverless.<region>.cloud.qdrant.io").withApiKey("<your-api-key>").build()); // @hide

                client
                    .countAsync(
                        "{collection_name}",
                        Filter.newBuilder().addMust(matchKeyword("color", "red")).build(),
                        true)
                    .get();
        }
}
