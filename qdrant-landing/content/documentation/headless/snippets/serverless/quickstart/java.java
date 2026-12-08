package com.example.snippets_amalgamation;

// @block-start connect
import static io.qdrant.client.PointIdFactory.id;
import static io.qdrant.client.QueryFactory.fusion;
import static io.qdrant.client.QueryFactory.nearest;
import static io.qdrant.client.QueryFactory.text;
import static io.qdrant.client.ServerlessPayloadIndexFactory.text;
import static io.qdrant.client.ValueFactory.value;
import static io.qdrant.client.VectorFactory.vector;
import static io.qdrant.client.VectorsFactory.namedVectors;
import static io.qdrant.client.WithPayloadSelectorFactory.enable;

import io.qdrant.client.QdrantServerlessClient;
import io.qdrant.client.grpc.JsonWithInt.Value;
import io.qdrant.client.grpc.Points.Document;
import io.qdrant.client.grpc.Points.Fusion;
import io.qdrant.client.grpc.Points.PointStruct;
import io.qdrant.client.grpc.Points.PrefetchQuery;
import io.qdrant.client.grpc.Points.QueryPoints;
import io.qdrant.client.grpc.Points.ScoredPoint;
import io.qdrant.client.grpc.serverless.ServerlessCollections.CollectionConfig;
import io.qdrant.client.grpc.serverless.ServerlessCollections.DenseVectorConfig;
import io.qdrant.client.grpc.serverless.ServerlessCollections.Distance;
import io.qdrant.client.grpc.serverless.ServerlessCollections.StopwordsSet;
import io.qdrant.client.grpc.serverless.ServerlessCollections.TextIndex;
import io.qdrant.client.grpc.serverless.ServerlessCollections.TextScoringParams;
import io.qdrant.client.grpc.serverless.ServerlessCollections.TextScoringType;
import io.qdrant.client.grpc.serverless.ServerlessCollections.Tokenizer;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

public class Snippet {
    public static void run() throws Exception {
        QdrantServerlessClient client =
            new QdrantServerlessClient(
                QdrantServerlessClient.newGrpcClientBuilder("serverless.<region>.cloud.qdrant.io")
                    .withApiKey("<your-api-key>")
                    .build());
        // @block-end connect

        // @block-start create-collection
        if (!client.collectionExistsAsync("menu").get()) {
            client
                .createCollectionAsync(
                    "menu",
                    CollectionConfig.newBuilder()
                        .putDenseVectors(
                            "dense",
                            DenseVectorConfig.newBuilder().setSize(384).setDistance(Distance.COSINE).build())
                        .putPayloadIndexes(
                            "description",
                            text(
                                TextIndex.newBuilder()
                                    .setTokenizer(Tokenizer.WORD)
                                    .setStopwords(StopwordsSet.newBuilder().addLanguages("english").build())
                                    .setScoring(
                                        TextScoringParams.newBuilder().setType(TextScoringType.BM25).build())
                                    .build()))
                        .build())
                .get();
        }
        // @block-end create-collection

        // @block-start ingest
        String model = "sentence-transformers/all-minilm-l6-v2";

        List<Map<String, Value>> menu =
            List.of(
                Map.of("name", value("Garden Salad"), "description", value("Crisp romaine, cherry tomatoes, cucumber, and lemon vinaigrette"), "price", value(9.0)),
                Map.of("name", value("Falafel Wrap"), "description", value("Chickpea fritters with tahini, pickled turnip, and parsley"), "price", value(11.5)),
                Map.of("name", value("Mushroom Risotto"), "description", value("Arborio rice slow-cooked with porcini and parmesan"), "price", value(16.0)),
                Map.of("name", value("Roasted Cauliflower"), "description", value("Whole head charred with cumin, pomegranate, and herbs"), "price", value(13.0)),
                Map.of("name", value("Caprese Salad"), "description", value("Buffalo mozzarella, basil, and heirloom tomatoes with olive oil"), "price", value(12.0)),
                Map.of("name", value("Lentil Soup"), "description", value("Red lentils simmered with carrot, celery, and cumin"), "price", value(8.0)),
                Map.of("name", value("Grilled Ribeye"), "description", value("Twelve-ounce cut finished with herb butter"), "price", value(32.0)),
                Map.of("name", value("Clam Chowder"), "description", value("New England style, with potato, bacon, and thyme"), "price", value(12.0)),
                Map.of("name", value("Roast Chicken"), "description", value("Half bird with lemon, garlic, and pan drippings"), "price", value(19.0)),
                Map.of("name", value("Seared Salmon"), "description", value("Fillet with dill cream and charred lemon"), "price", value(24.0)),
                Map.of("name", value("Tiramisu"), "description", value("Espresso-soaked ladyfingers layered with mascarpone"), "price", value(8.5)));

        List<PointStruct> points = new ArrayList<>();
        for (int idx = 0; idx < menu.size(); idx++) {
            Map<String, Value> item = menu.get(idx);
            String description = item.get("description").getStringValue();
            points.add(
                PointStruct.newBuilder()
                    .setId(id(idx))
                    .setVectors(
                        namedVectors(
                            Map.of(
                                "dense",
                                vector(Document.newBuilder().setText(description).setModel(model).build()))))
                    .putAllPayload(item)
                    .build());
        }

        client.upsertAsync("menu", points).get();
        // @block-end ingest

        // @block-start semantic-search
        List<ScoredPoint> results =
            client
                .queryAsync(
                    QueryPoints.newBuilder()
                        .setCollectionName("menu")
                        .setQuery(
                            nearest(Document.newBuilder().setText("vegetarian dishes").setModel(model).build()))
                        .setUsing("dense")
                        .setLimit(3)
                        .setWithPayload(enable(true))
                        .build())
                .get();

        for (ScoredPoint hit : results) {
            System.out.println(hit.getPayloadMap().get("name").getStringValue() + " " + hit.getScore());
        }
        // @block-end semantic-search

        // @block-start keyword-search
        results =
            client
                .queryAsync(
                    QueryPoints.newBuilder()
                        .setCollectionName("menu")
                        .setQuery(text("tahini"))
                        .setUsing("description")
                        .setLimit(3)
                        .setWithPayload(enable(true))
                        .build())
                .get();

        for (ScoredPoint hit : results) {
            System.out.println(hit.getPayloadMap().get("name").getStringValue() + " " + hit.getScore());
        }
        // @block-end keyword-search

        // @block-start hybrid-search
        String query = "a vegetarian dish with tahini";

        results =
            client
                .queryAsync(
                    QueryPoints.newBuilder()
                        .setCollectionName("menu")
                        .addPrefetch(
                            PrefetchQuery.newBuilder()
                                .setQuery(
                                    nearest(Document.newBuilder().setText(query).setModel(model).build()))
                                .setUsing("dense")
                                .setLimit(10)
                                .build())
                        .addPrefetch(
                            PrefetchQuery.newBuilder()
                                .setQuery(text(query))
                                .setUsing("description")
                                .setLimit(10)
                                .build())
                        .setQuery(fusion(Fusion.RRF))
                        .setLimit(3)
                        .setWithPayload(enable(true))
                        .build())
                .get();

        for (ScoredPoint hit : results) {
            System.out.println(hit.getPayloadMap().get("name").getStringValue() + " " + hit.getScore());
        }
        // @block-end hybrid-search

        // @block-start delete-collection
        client.deleteCollectionAsync("menu").get();
        // @block-end delete-collection
    }
}
