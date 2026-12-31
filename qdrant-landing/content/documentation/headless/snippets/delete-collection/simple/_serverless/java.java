package com.example.snippets_amalgamation;

import io.qdrant.client.QdrantServerlessClient;

public class Snippet {
        public static void run() throws Exception {
                QdrantServerlessClient client = new QdrantServerlessClient(QdrantServerlessClient.newGrpcClientBuilder("serverless.<region>.cloud.qdrant.io").withApiKey("<your-api-key>").build()); // @hide

                client.deleteCollectionAsync("{collection_name}").get();
        }
}
