---
title: LangWatch
short_description: "Trace Qdrant upserts and queries with OpenTelemetry and see them in LangWatch next to the model calls of your application."
description: "Send Qdrant client spans to LangWatch over OpenTelemetry with the OpenLLMetry Qdrant instrumentation and a standard OTLP exporter in Python."
weight: 7
---

# LangWatch

[LangWatch](https://langwatch.ai/) is an open-source platform to trace, evaluate, and test LLM applications and agents. It is available as a cloud service, and you can [self-host it](https://langwatch.ai/docs/self-hosting/overview).

LangWatch accepts OpenTelemetry traces over HTTP. The [OpenLLMetry](/documentation/observability/openllmetry/) instrumentation for `qdrant_client` creates a span for each upsert and query, and a standard OpenTelemetry exporter sends these spans to LangWatch. If you also trace your model calls, make them inside the same parent span to see retrieval and answer in one trace.

## Usage

1. Install the packages:

```console
pip install qdrant-client opentelemetry-instrumentation-qdrant opentelemetry-exporter-otlp-proto-http
```

2. Create a project at [app.langwatch.ai](https://app.langwatch.ai) and export its API key:

```console
export LANGWATCH_API_KEY="your-api-key"
```

3. Set up the exporter, turn on the instrumentation, and use Qdrant as usual. This example runs Qdrant in memory:

```python
import os

from opentelemetry import trace
from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter
from opentelemetry.instrumentation.qdrant import QdrantInstrumentor
from opentelemetry.sdk.resources import Resource
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor
from qdrant_client import QdrantClient, models

provider = TracerProvider(resource=Resource.create({"service.name": "qdrant-demo"}))
provider.add_span_processor(
    BatchSpanProcessor(
        OTLPSpanExporter(
            endpoint="https://app.langwatch.ai/api/otel/v1/traces",
            headers={"Authorization": f"Bearer {os.environ['LANGWATCH_API_KEY']}"},
        )
    )
)
trace.set_tracer_provider(provider)

QdrantInstrumentor().instrument()

client = QdrantClient(":memory:")
client.create_collection(
    "docs", vectors_config=models.VectorParams(size=4, distance=models.Distance.COSINE)
)

tracer = trace.get_tracer(__name__)
with tracer.start_as_current_span("answer-question"):
    client.upsert(
        collection_name="docs",
        points=[
            models.PointStruct(
                id=1, vector=[0.1, 0.2, 0.3, 0.4], payload={"text": "chunk text"}
            )
        ],
    )
    results = client.query_points(
        collection_name="docs", query=[0.1, 0.2, 0.3, 0.4], limit=5
    )

print(results.points)

provider.shutdown()
```

The trace has an `answer-question` span with two children, `qdrant.upsert` and `qdrant.query_points`. The Qdrant spans record the collection name, the number of points, and the query limit. They do not record the payload of the retrieved points.

If you self-host LangWatch, replace `https://app.langwatch.ai` with the address of your instance. LangWatch accepts OTLP over HTTP only, so use the HTTP exporter and not the gRPC one.

## Further Reading

- [LangWatch OpenTelemetry guide](https://langwatch.ai/docs/integration/opentelemetry/guide)
- [Qdrant instrumentation source code](https://github.com/traceloop/openllmetry/tree/main/packages/opentelemetry-instrumentation-qdrant)
