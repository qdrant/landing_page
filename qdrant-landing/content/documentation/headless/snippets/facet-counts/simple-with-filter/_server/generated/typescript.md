```typescript
import { QdrantClient } from "@qdrant/js-client-rest";

client.facet("{collection_name}", {
    filter: {
        must: [
            {
                key: "color",
                match: {
                    value: "red",
                },
            },
        ],
    },
    key: "size",
});
```
