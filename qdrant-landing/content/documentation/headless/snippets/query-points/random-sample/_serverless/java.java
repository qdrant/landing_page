package com.example.snippets_amalgamation;

import static io.qdrant.client.QueryFactory.sample;

import io.qdrant.client.QdrantServerlessClient;
import io.qdrant.client.grpc.Points.QueryPoints;
import io.qdrant.client.grpc.Points.Sample;

public class Snippet {
        public static void run() throws Exception {
                QdrantServerlessClient client = new QdrantServerlessClient(QdrantServerlessClient.newGrpcClientBuilder("serverless.<region>.cloud.qdrant.io").withApiKey("<your-api-key>").build()); // @hide


                client
                    .queryAsync(
                        QueryPoints.newBuilder()
                            .setCollectionName("{collection_name}")
                            .setQuery(sample(Sample.Random))
                            .build())
                    .get();
        }
}
