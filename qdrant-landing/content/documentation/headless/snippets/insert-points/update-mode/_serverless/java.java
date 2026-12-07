package com.example.snippets_amalgamation;

import static io.qdrant.client.PointIdFactory.id;
import static io.qdrant.client.ValueFactory.value;
import static io.qdrant.client.VectorsFactory.vectors;

import io.qdrant.client.QdrantServerlessClient;
import io.qdrant.client.grpc.Points.PointStruct;
import io.qdrant.client.grpc.Points.UpdateMode;
import io.qdrant.client.grpc.Points.UpsertPoints;
import java.util.List;
import java.util.Map;

public class Snippet {
        public static void run() throws Exception {
                QdrantServerlessClient client = new QdrantServerlessClient(QdrantServerlessClient.newGrpcClientBuilder("serverless.<region>.cloud.qdrant.io").withApiKey("<your-api-key>").build()); // @hide

                client
                    .upsertAsync(
                        UpsertPoints.newBuilder()
                            .setCollectionName("{collection_name}")
                            .addAllPoints(
                                List.of(
                                    PointStruct.newBuilder()
                                        .setId(id(1))
                                        .setVectors(vectors(0.9f, 0.1f, 0.1f))
                                        .putAllPayload(Map.of("color", value("red")))
                                        .build(),
                                    PointStruct.newBuilder()
                                        .setId(id(2))
                                        .setVectors(vectors(0.1f, 0.9f, 0.1f))
                                        .putAllPayload(Map.of("color", value("green")))
                                        .build(),
                                    PointStruct.newBuilder()
                                        .setId(id(3))
                                        .setVectors(vectors(0.1f, 0.1f, 0.9f))
                                        .putAllPayload(Map.of("color", value("blue")))
                                        .build()))
                            .setUpdateMode(UpdateMode.InsertOnly)
                            .build())
                    .get();
        }
}
