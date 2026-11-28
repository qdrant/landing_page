```typescript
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
```
