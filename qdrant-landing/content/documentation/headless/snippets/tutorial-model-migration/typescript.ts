import { QdrantClient } from "@qdrant/js-client-rest";

// @hide-start
const QDRANT_URL = "";
const QDRANT_API_KEY = "";

const client = new QdrantClient({
    url: QDRANT_URL,
    apiKey: QDRANT_API_KEY,
});

const NEW_COLLECTION = "new_collection";
const OLD_COLLECTION = "old_collection";

const OLD_MODEL = "sentence-transformers/all-minilm-l6-v2";
const NEW_MODEL = "mixedbread-ai/mxbai-embed-large-v1";

const COLLECTION = "my_collection";
const OLD_VECTOR = "old-model";
const NEW_VECTOR = "new-model";
// @hide-end

// @block-start create-new-collection
await client.createCollection(NEW_COLLECTION, {
    vectors: {
        size: 1024, // Size of the new embedding vectors
        distance: "Cosine", // Similarity function for the new model
    },
});
// @block-end create-new-collection

// @block-start upsert-old-collection
await client.upsert(OLD_COLLECTION, {
    points: [
        {
            id: 1,
            vector: {
                text: "Example document",
                model: OLD_MODEL,
            },
            payload: { text: "Example document" },
        },
    ],
});
// @block-end upsert-old-collection

// @block-start upsert-new-collection
await client.upsert(NEW_COLLECTION, {
    points: [
        {
            id: 1,
            // Use the new embedding model to encode the document
            vector: {
                text: "Example document",
                model: NEW_MODEL,
            },
            payload: { text: "Example document" },
        },
    ],
});
// @block-end upsert-new-collection

// @block-start migrate-points
let lastOffset: number | string | undefined = undefined;
const batchSize = 100; // Number of points to read in each batch
let reachedEnd = false;

while (!reachedEnd) {
    // Get the next batch of points from the old collection
    const scrollResult = await client.scroll(OLD_COLLECTION, {
        limit: batchSize,
        offset: lastOffset,
        // Include payloads in the response, as we need them to re-embed the vectors
        with_payload: true,
        // We don't need the old vectors, so let's save on the bandwidth
        with_vector: false,
    });

    const records = scrollResult.points;
    lastOffset = scrollResult.next_page_offset as number | string | undefined;

    // Re-embed the points using the new model
    const points = records.map((record) => ({
        // Keep the original ID to ensure consistency
        id: record.id,
        // Use the new embedding model to encode the text from the payload,
        // assuming that was the original source of the embedding
        vector: {
            text: ((record.payload?.text as string) ?? ""),
            model: NEW_MODEL,
        },
        // Keep the original payload
        payload: record.payload,
    }));

    // Upsert the re-embedded points into the new collection
    await client.upsert(NEW_COLLECTION, {
        points,
        // Only insert the point if a point with this ID does not already exist.
        update_mode: "insert_only" as const,
    });

    // Check if we reached the end of the collection
    reachedEnd = lastOffset == null;
}
// @block-end migrate-points

// @block-start alias-update
await client.updateCollectionAliases({
  actions: [
    {
      delete_alias: {
        alias_name: "prod",
      },
    },
    {
      create_alias: {
        collection_name: NEW_COLLECTION,
        alias_name: "prod",
      },
    },
  ],
});
// @block-end alias-update

// @block-start search-old-collection
const results = await client.query(OLD_COLLECTION, {
    query: {
        text: "my query",
        model: OLD_MODEL,
    },
    limit: 10,
});
// @block-end search-old-collection

// @block-start search-new-collection
const resultsNew = await client.query(NEW_COLLECTION, {
    query: {
        text: "my query",
        model: NEW_MODEL,
    },
    limit: 10,
});
// @block-end search-new-collection

// @block-start add-named-vector
await client.createVectorName(COLLECTION, NEW_VECTOR, {
    dense: {
        size: 1024, // Size of the new embedding vectors
        distance: "Cosine", // Similarity function for the new model
    },
});
// @block-end add-named-vector

// @block-start upsert-both-vectors
await client.upsert(COLLECTION, {
    points: [
        {
            id: 1,
            vector: {
                [OLD_VECTOR]: {
                    text: "Example document",
                    model: OLD_MODEL,
                },
                [NEW_VECTOR]: {
                    text: "Example document",
                    model: NEW_MODEL,
                },
            },
            payload: { text: "Example document" },
        },
    ],
});
// @block-end upsert-both-vectors

// @block-start re-embed-existing
let reEmbedLastOffset: number | string | undefined = undefined;
const reEmbedBatchSize = 100;
let reEmbedReachedEnd = false;

while (!reEmbedReachedEnd) {
    const reEmbedScrollResult = await client.scroll(COLLECTION, {
        limit: reEmbedBatchSize,
        offset: reEmbedLastOffset,
        with_payload: true,
        with_vector: false,
    });

    const records = reEmbedScrollResult.points;
    reEmbedLastOffset = reEmbedScrollResult.next_page_offset as number | string | undefined;

    // Update only the new vector on each point; the old vector and payload are untouched
    await client.updateVectors(COLLECTION, {
        points: records.map((record) => ({
            id: record.id,
            vector: {
                [NEW_VECTOR]: {
                    text: ((record.payload?.text as string) ?? ""),
                    model: NEW_MODEL,
                },
            },
        })),
    });

    reEmbedReachedEnd = reEmbedLastOffset == null;
}
// @block-end re-embed-existing

// @block-start search-with-old-vector
const oldVectorResults = await client.query(COLLECTION, {
    query: {
        text: "my query",
        model: OLD_MODEL,
    },
    using: OLD_VECTOR,
    limit: 10,
});
// @block-end search-with-old-vector

// @block-start count-missing
await client.count(COLLECTION, {
    filter: {
        must_not: [
            {
                has_vector: NEW_VECTOR,
            },
        ],
    },
    exact: true,
});
// @block-end count-missing

// @block-start search-with-new-vector
const newVectorResults = await client.query(COLLECTION, {
    query: {
        text: "my query",
        model: NEW_MODEL,
    },
    using: NEW_VECTOR,
    limit: 10,
});
// @block-end search-with-new-vector

// @block-start delete-old-named-vector
await client.deleteVectorName(COLLECTION, OLD_VECTOR);
// @block-end delete-old-named-vector
