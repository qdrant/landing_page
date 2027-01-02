import { QdrantClient } from "@qdrant/js-client-rest"; // @hide

const client = new QdrantClient({ host: "localhost", port: 6333 }); // @hide

client.queryBatch("{collection_name}", {
    searches: [
        {
            query: [0.2, 0.1, 0.9, 0.7],
            limit: 3,
        },
        {
            query: 99999,
            limit: 3,
        },
    ],
    on_error: "fail_query",
});
