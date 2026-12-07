package com.example.snippets_amalgamation;

import static io.qdrant.client.PointIdFactory.id;

import io.qdrant.client.QdrantServerlessClient;
import java.util.List;

public class Snippet {
        public static void run() throws Exception {
                QdrantServerlessClient client = new QdrantServerlessClient(QdrantServerlessClient.newGrpcClientBuilder("serverless.<region>.cloud.qdrant.io").withApiKey("<your-api-key>").build()); // @hide

                client
                    .deletePayloadAsync(
                        "{collection_name}",
                        List.of("color", "price"),
                        List.of(id(0), id(3), id(100)),
                        true,
                        null,
                        null)
                    .get();
        }
}
