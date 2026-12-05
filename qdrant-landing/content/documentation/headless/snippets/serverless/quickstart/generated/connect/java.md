```java
import static io.qdrant.client.PointIdFactory.*;
import static io.qdrant.client.QueryFactory.*;
import static io.qdrant.client.ServerlessPayloadIndexFactory.*;
import static io.qdrant.client.ValueFactory.*;
import static io.qdrant.client.VectorFactory.*;
import static io.qdrant.client.VectorsFactory.*;
import static io.qdrant.client.WithPayloadSelectorFactory.*;

import io.qdrant.client.QdrantServerlessClient;
import io.qdrant.client.grpc.JsonWithInt.*;
import io.qdrant.client.grpc.Points.*;
import io.qdrant.client.grpc.serverless.ServerlessCollections.*;
import java.util.*;

QdrantServerlessClient client =
    new QdrantServerlessClient(
        QdrantServerlessClient.newGrpcClientBuilder("serverless.<region>.cloud.qdrant.io")
            .withApiKey("<your-api-key>")
            .build());
```
