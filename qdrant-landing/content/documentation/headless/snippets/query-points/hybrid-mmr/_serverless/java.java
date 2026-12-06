package com.example.snippets_amalgamation;

import static io.qdrant.client.QueryFactory.nearest;
import static io.qdrant.client.VectorInputFactory.vectorInput;

import io.qdrant.client.QdrantServerlessClient;
import io.qdrant.client.grpc.Points.Mmr;
import io.qdrant.client.grpc.Points.QueryPoints;

public class Snippet {
        public static void run() throws Exception {
                QdrantServerlessClient client = new QdrantServerlessClient(QdrantServerlessClient.newGrpcClientBuilder("serverless.<region>.cloud.qdrant.io").withApiKey("<your-api-key>").build()); // @hide

                client
                    .queryAsync(
                        QueryPoints.newBuilder()
                            .setCollectionName("{collection_name}")
                            .setQuery(
                                nearest(
                                    vectorInput(0.01f, 0.45f, 0.67f), // <-- search vector
                                    Mmr.newBuilder()
                                        .setDiversity(0.5f) // 0.0 - relevance; 1.0 - diversity
                                        .setCandidatesLimit(100) // num of candidates to preselect
                                        .build()))
                            .setLimit(10)
                            .build())
                    .get();
        }
}
