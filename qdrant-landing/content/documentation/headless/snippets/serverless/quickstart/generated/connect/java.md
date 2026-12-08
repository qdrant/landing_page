```java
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

QdrantServerlessClient client =
    new QdrantServerlessClient(
        QdrantServerlessClient.newGrpcClientBuilder("serverless.<region>.cloud.qdrant.io")
            .withApiKey("<your-api-key>")
            .build());
```
