import { QdrantClient } from "@qdrant/js-client-rest"; // @hide

const client = new QdrantClient({ host: "localhost", port: 6333 }); // @hide

await client.updateCollection("{collection_name}", {
  hnsw_config: {
    indexing_algorithm: "hnsw",
  },
});
