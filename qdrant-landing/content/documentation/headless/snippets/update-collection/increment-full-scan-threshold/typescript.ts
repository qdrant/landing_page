import { QdrantClient } from "@qdrant/js-client-rest"; // @hide

const client = new QdrantClient({ host: "localhost", port: 6333 }); // @hide

// @block-start get-current-value
const collectionInfo = await client.getCollection("{collection_name}");
const baseThreshold = collectionInfo.config.hnsw_config.full_scan_threshold;
// @block-end get-current-value

// @block-start update-collection
await client.updateCollection("{collection_name}", {
  hnsw_config: {
    full_scan_threshold: baseThreshold + 1,
  },
});
// @block-end update-collection
