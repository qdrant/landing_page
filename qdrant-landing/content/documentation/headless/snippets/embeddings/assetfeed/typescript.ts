// @block-start setup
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
// @block-end setup

// @block-start embed-documents
const documents = [
  "Qdrant is a vector search engine.",
  "AssetFeed embeddings turn text into dense vectors.",
];

const data = await assetfeedEmbed(documents, "document");

await client.upsert("{collection_name}", {
  points: data.map((item) => ({
    id: item.index,
    vector: item.embedding,
    payload: { text: documents[item.index] },
  })),
});
// @block-end embed-documents

// @block-start embed-queries
const queryData = await assetfeedEmbed("What is Qdrant?", "query");

const { points: hits } = await client.query("{collection_name}", {
  query: queryData[0].embedding,
  limit: 3,
  with_payload: true,
});
// @block-end embed-queries

// @block-start rerank
const rerankResponse = await fetch(`${baseUrl}/rerank`, {
  method: "POST",
  headers,
  body: JSON.stringify({
    model: "assetfeed/assetfeed-rerank-v1",
    query: "What is Qdrant?",
    documents: hits.map((hit) => String(hit.payload?.text)),
    top_n: 2,
  }),
});
if (!rerankResponse.ok) {
  throw new Error(`Rerank request failed: ${rerankResponse.status}`);
}

const { results } = (await rerankResponse.json()) as {
  results: { index: number; relevance_score: number }[];
};
for (const result of results) {
  console.log(hits[result.index].payload?.text, result.relevance_score);
}
// @block-end rerank
