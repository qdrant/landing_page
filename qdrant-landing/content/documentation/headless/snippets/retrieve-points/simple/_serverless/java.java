package com.example.snippets_amalgamation;

import static io.qdrant.client.PointIdFactory.id;

import io.qdrant.client.QdrantServerlessClient;
import java.util.List;

public class Snippet {
        public static void run() throws Exception {
                QdrantServerlessClient client = new QdrantServerlessClient(QdrantServerlessClient.newGrpcClientBuilder("serverless.<region>.cloud.qdrant.io").withApiKey("<your-api-key>").build()); // @hide

                client
                    .retrieveAsync("{collection_name}", List.of(id(0), id(30), id(100)), false, false, null)
                    .get();
        }
}
