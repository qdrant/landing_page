package com.example.snippets_amalgamation;

import static io.qdrant.client.PointIdFactory.id;
import static io.qdrant.client.ValueFactory.value;
import static io.qdrant.client.VectorFactory.vector;
import static io.qdrant.client.VectorsFactory.namedVectors;

import io.grpc.Context;
import io.qdrant.client.QdrantServerlessClient;
import io.qdrant.client.RequestHeaders;
import io.qdrant.client.grpc.Points.Document;
import io.qdrant.client.grpc.Points.PointStruct;
import java.util.List;
import java.util.Map;

public class Snippet {
        public static void run() throws Exception {
                QdrantServerlessClient client = new QdrantServerlessClient(QdrantServerlessClient.newGrpcClientBuilder("serverless.<region>.cloud.qdrant.io").withApiKey("<your-api-key>").build()); // @hide

                Context ctx = RequestHeaders.withHeader(
                    Context.current(), "openai-api-key", "<YOUR_OPENAI_API_KEY>");

                ctx.call(() -> client
                    .upsertAsync(
                        "{collection_name}",
                        List.of(
                            PointStruct.newBuilder()
                                .setId(id(1))
                                .setVectors(
                                    namedVectors(
                                        Map.of(
                                            "large",
                                            vector(
                                                Document.newBuilder()
                                                    .setModel("openai/text-embedding-3-small")
                                                    .setText("Recipe for baking chocolate chip cookies")
                                                    .build()),
                                            "small",
                                            vector(
                                                Document.newBuilder()
                                                    .setModel("openai/text-embedding-3-small")
                                                    .setText("Recipe for baking chocolate chip cookies")
                                                    .putAllOptions(Map.of("mrl", value(64)))
                                                    .build()))))
                                .build()))
                    .get());
        }
}
