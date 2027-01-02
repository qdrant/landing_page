import { QdrantClient } from "@qdrant/js-client-rest"; // @hide

const client = new QdrantClient({ host: "localhost", port: 6333 }); // @hide

client.query("{collection_name}", {
    prefetch: [
        // Prefetches here
    ],
    query: {
        dbsf: {
            weights: [0.7, 0.3],
        },
    },
    limit: 10,
});
