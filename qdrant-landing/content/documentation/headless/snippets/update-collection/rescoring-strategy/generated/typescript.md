```typescript
import { QdrantClient } from "@qdrant/js-client-rest";

client.updateCollection("{collection_name}", {
  rescoring_strategy: "auto",
});
```
