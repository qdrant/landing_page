package com.example.snippets_amalgamation;

import io.qdrant.client.grpc.Collections.CollectionInfo;
import io.qdrant.client.grpc.Collections.HnswConfigDiff;
import io.qdrant.client.grpc.Collections.IndexingEffort;
import io.qdrant.client.grpc.Collections.UpdateCollection;
import java.util.Map;

public class Snippet {
        public static void run() throws Exception {
                // @hide-start
                io.qdrant.client.QdrantClient client =
                    new io.qdrant.client.QdrantClient(io.qdrant.client.QdrantGrpcClient.newBuilder("localhost", 6334, false).build());
                // @hide-end

                // @block-start get-current-value
                CollectionInfo collectionInfo = client.getCollectionInfoAsync("{collection_name}").get();
                HnswConfigDiff hnswConfig = collectionInfo.getConfig().getHnswConfig();

                // If ef_construct isn't set, it's derived from indexing_effort, which defaults to medium
                Map<IndexingEffort, Long> defaultEf = Map.of(
                    IndexingEffort.IndexingEffortLow, 64L,
                    IndexingEffort.IndexingEffortMedium, 100L,
                    IndexingEffort.IndexingEffortHigh, 200L,
                    IndexingEffort.IndexingEffortXHigh, 400L);
                long baseEf = hnswConfig.hasEfConstruct()
                    ? hnswConfig.getEfConstruct()
                    : defaultEf.getOrDefault(hnswConfig.getIndexingEffort(), 100L);
                // @block-end get-current-value

                // @block-start update-collection
                client
                    .updateCollectionAsync(
                        UpdateCollection.newBuilder()
                            .setCollectionName("{collection_name}")
                            .setHnswConfig(
                                HnswConfigDiff.newBuilder()
                                    .setEfConstruct(baseEf + 1)
                                    .build())
                            .build())
                    .get();
                // @block-end update-collection
        }
}
