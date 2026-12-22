import { QdrantClient } from "@qdrant/js-client-rest"; // @hide

const client = new QdrantClient({ host: "localhost", port: 6333 }); // @hide

// @block-start get-current-value
const collectionInfo = await client.getCollection("{collection_name}");
const hnswConfig = collectionInfo.config.hnsw_config;

// If ef_construct isn't set, it's derived from indexing_effort, which defaults to medium
const defaultEf = { low: 64, medium: 100, high: 200, xhigh: 400 };
const effort = hnswConfig.indexing_effort;
const baseEf =
  hnswConfig.ef_construct ?? defaultEf[typeof effort === "string" ? effort : "medium"];
// @block-end get-current-value

// @block-start update-collection
await client.updateCollection("{collection_name}", {
  hnsw_config: {
    ef_construct: baseEf + 1,
  },
});
// @block-end update-collection
