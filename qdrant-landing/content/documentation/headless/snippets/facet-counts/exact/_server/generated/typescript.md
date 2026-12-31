```typescript
import { QdrantClient } from "@qdrant/js-client-rest";

client.facet("{collection_name}", {
    key: "size",
    exact: true,
});
```
