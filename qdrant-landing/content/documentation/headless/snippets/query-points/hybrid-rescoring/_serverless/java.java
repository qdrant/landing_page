package com.example.snippets_amalgamation;

import static io.qdrant.client.QueryFactory.nearest;

import io.qdrant.client.QdrantServerlessClient;
import io.qdrant.client.grpc.Points.PrefetchQuery;
import io.qdrant.client.grpc.Points.QueryPoints;

public class Snippet {
        public static void run() throws Exception {
                QdrantServerlessClient client = new QdrantServerlessClient(QdrantServerlessClient.newGrpcClientBuilder("serverless.<region>.cloud.qdrant.io").withApiKey("<your-api-key>").build()); // @hide

                client
                    .queryAsync(
                        QueryPoints.newBuilder()
                            .setCollectionName("{collection_name}")
                            .addPrefetch(
                                PrefetchQuery.newBuilder()
                                    .setQuery(nearest(1, 23, 45, 67))	// <------------- small byte vector
                                    .setLimit(1000)
                                    .setUsing("mrl_byte")
                                    .build())
                            .setQuery(nearest(0.01f, 0.299f, 0.45f, 0.67f))	 // <-- full vector
                            .setUsing("full")
                            .setLimit(10)
                            .build())
                    .get();
        }
}
