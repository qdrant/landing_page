import { QdrantClient } from "@qdrant/js-client-rest"; // @hide

const client = new QdrantClient({ host: "localhost", port: 6333 }); // @hide

client.query("{collection_name}", {
    prefetch: [
        {
            query: { text: "time travel" },
            using: 'title',
            limit: 20,
        },
        {
            query: [0.01, 0.45, 0.67],
            using: 'dense',
            limit: 20,
        },
    ],
    query: {
        rrf: {},
    },
    with_prefetch_scores: true,
    limit: 10,
});
