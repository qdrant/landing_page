package com.example.snippets_amalgamation;

import static io.qdrant.client.ServerlessPayloadIndexFactory.keyword;
import static io.qdrant.client.ServerlessPayloadIndexFactory.text;

import io.qdrant.client.QdrantServerlessClient;
import io.qdrant.client.grpc.serverless.ServerlessCollections.CollectionConfig;
import io.qdrant.client.grpc.serverless.ServerlessCollections.DenseVectorConfig;
import io.qdrant.client.grpc.serverless.ServerlessCollections.Distance;
import io.qdrant.client.grpc.serverless.ServerlessCollections.TextIndex;
import io.qdrant.client.grpc.serverless.ServerlessCollections.TextScoringParams;
import io.qdrant.client.grpc.serverless.ServerlessCollections.TextScoringType;
import io.qdrant.client.grpc.serverless.ServerlessCollections.Tokenizer;

public class Snippet {
  public static void run() throws Exception {
    QdrantServerlessClient client = new QdrantServerlessClient(QdrantServerlessClient.newGrpcClientBuilder("serverless.<region>.cloud.qdrant.io").withApiKey("<your-api-key>").build()); // @hide

    client
        .createCollectionAsync(
            "books",
            CollectionConfig.newBuilder()
                .putDenseVectors(
                    "description-dense",
                    DenseVectorConfig.newBuilder()
                        .setSize(384)
                        .setDistance(Distance.COSINE)
                        .build())
                .putPayloadIndexes(
                    "title",
                    text(
                        TextIndex.newBuilder()
                            .setTokenizer(Tokenizer.WORD)
                            .setPhraseMatching(true)
                            .setScoring(
                                TextScoringParams.newBuilder().setType(TextScoringType.BM25).build())
                            .build()))
                .putPayloadIndexes("author", keyword())
                .build())
        .get();
  }
}
