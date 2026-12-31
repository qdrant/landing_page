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
                                .setText("The Time Machine")
                                .setModel("qdrant/bm25")
                                .putOptions("avg_len", value(5.0))
                                .build()))))
            .putAllPayload(
                Map.of(
                    "title", value("The Time Machine"),
                    "author", value("H.G. Wells"),
                    "isbn", value("9780553213515")))
            .build();

    client.upsertAsync("books", List.of(point)).get();
  }
}
