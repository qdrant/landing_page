package com.example.snippets_amalgamation;

import static io.qdrant.client.ExpressionFactory.constant;
import static io.qdrant.client.ExpressionFactory.datetime;
import static io.qdrant.client.ExpressionFactory.datetimeKey;
import static io.qdrant.client.ExpressionFactory.expDecay;
import static io.qdrant.client.ExpressionFactory.mult;
import static io.qdrant.client.ExpressionFactory.sum;
import static io.qdrant.client.ExpressionFactory.variable;
import static io.qdrant.client.QueryFactory.formula;
import static io.qdrant.client.QueryFactory.nearest;
import static io.qdrant.client.QueryFactory.rrf;
import static io.qdrant.client.QueryFactory.text;

import io.qdrant.client.QdrantServerlessClient;
import io.qdrant.client.grpc.Points.DecayParamsExpression;
import io.qdrant.client.grpc.Points.Formula;
import io.qdrant.client.grpc.Points.MultExpression;
import io.qdrant.client.grpc.Points.PrefetchQuery;
import io.qdrant.client.grpc.Points.QueryPoints;
import io.qdrant.client.grpc.Points.Rrf;
import io.qdrant.client.grpc.Points.SumExpression;

public class Snippet {
        public static void run() throws Exception {
                QdrantServerlessClient client = new QdrantServerlessClient(QdrantServerlessClient.newGrpcClientBuilder("serverless.<region>.cloud.qdrant.io").withApiKey("<your-api-key>").build()); // @hide

                client
                    .queryAsync(
                        QueryPoints.newBuilder()
                            .setCollectionName("{collection_name}")
                            .addPrefetch(
                                PrefetchQuery.newBuilder()
                                    .addPrefetch(
                                        PrefetchQuery.newBuilder()
                                            .setQuery(text("time travel"))
                                            .setUsing("title")
                                            .setLimit(100)
                                            .build())
                                    .addPrefetch(
                                        PrefetchQuery.newBuilder()
                                            .setQuery(nearest(0.01f, 0.45f, 0.67f))
                                            .setUsing("dense")
                                            .setLimit(100)
                                            .build())
                                    .setQuery(rrf(Rrf.newBuilder().build()))
                                    .setLimit(100)
                                    .build())
                            .setQuery(
                                formula(
                                    Formula.newBuilder()
                                        .setExpression(
                                            sum(
                                                SumExpression.newBuilder()
                                                    .addSum(variable("$score"))
                                                    .addSum(
                                                        mult(
                                                            MultExpression.newBuilder()
                                                                .addMult(constant(0.1f))
                                                                .addMult(
                                                                    expDecay(
                                                                        DecayParamsExpression.newBuilder()
                                                                            .setX(datetimeKey("published_at"))
                                                                            .setTarget(
                                                                                datetime("YYYY-MM-DDT00:00:00Z"))
                                                                            .setScale(86400 * 180)
                                                                            .setMidpoint(0.5f)
                                                                            .build()))
                                                                .build()))
                                                    .build()))
                                        .build()))
                            .setLimit(10)
                            .build())
                    .get();
        }
}
