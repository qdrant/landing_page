```typescript
import { QdrantClient } from "@qdrant/js-client-rest";

const baseUrl = "https://api.assetfeed.com/api/v1/models";
const headers = {
  Authorization: `Bearer ${process.env.ASSETFEED_API_KEY}`,
  "Content-Type": "application/json",
};

async function assetfeedEmbed(input: string | string[], inputType: "document" | "query") {
  const response = await fetch(`${baseUrl}/embeddings`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      model: "assetfeed/assetfeed-embed-v1",
      input,
      input_type: inputType,
    }),
  });
  if (!response.ok) {
    throw new Error(`Embeddings request failed: ${response.status}`);
  }
  const body = (await response.json()) as { data: { index: number; embedding: number[] }[] };
  return body.data;
}

const client = new QdrantClient({ url: "http://localhost:6333" });

await client.createCollection("{collection_name}", {
  vectors: { size: 1024, distance: "Cosine" },
});
```
