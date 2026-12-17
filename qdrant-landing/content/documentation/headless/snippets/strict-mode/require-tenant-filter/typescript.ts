import { QdrantClient } from "@qdrant/js-client-rest"; // @hide

const client = new QdrantClient({ host: "localhost", port: 6333 }); // @hide

client.createCollection("{collection_name}", {
  strict_mode_config: {
    enabled: true,
    require_tenant_filter: true,
  },
});
