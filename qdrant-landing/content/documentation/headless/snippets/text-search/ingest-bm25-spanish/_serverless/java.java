package com.example.snippets_amalgamation;

import static io.qdrant.client.PointIdFactory.id;
import static io.qdrant.client.ValueFactory.value;
import static io.qdrant.client.VectorFactory.vector;
import static io.qdrant.client.VectorsFactory.namedVectors;

import io.qdrant.client.QdrantServerlessClient;
import io.qdrant.client.grpc.Points.*;
import java.util.*;

public class Snippet {
  public static void run() throws Exception {
    QdrantServerlessClient client = new QdrantServerlessClient(QdrantServerlessClient.newGrpcClientBuilder("serverless.<region>.cloud.qdrant.io").withApiKey("<your-api-key>").build()); // @hide

    PointStruct point =
        PointStruct.newBuilder()
            .setId(id(1))
            .setVectors(
                namedVectors(
                    Map.of(
                        "title-bm25",
                        vector(
                            Document.newBuilder()
                                .setText("La Máquina del Tiempo")
                                .setModel("qdrant/bm25")
                                .putOptions("language", value("spanish"))
                                .build()))))
            .putAllPayload(
                Map.of(
                    "title", value("La Máquina del Tiempo"),
                    "author", value("H.G. Wells"),
                    "isbn", value("9788411486880")))
            .build();

    client.upsertAsync("books", List.of(point)).get();
  }
}
