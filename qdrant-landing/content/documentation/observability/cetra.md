---
title: cetra
short_description: "Trace Qdrant operations in cetra, an open-source LLM observability and evaluation platform, through OpenLIT or OpenLLMetry over OTLP."
description: "Send the Qdrant spans of OpenLIT or OpenLLMetry to cetra over OTLP, where reads show up as retriever spans and writes as plain spans."
weight: 20
---

# cetra

[cetra](https://cetra.sh) is an open-source LLM observability and evaluation platform. It runs as one binary, self-hosted or on cetra Cloud, and ingests OpenTelemetry traces over OTLP.

cetra reads the Qdrant spans that [OpenLIT](/documentation/observability/openlit/) and [OpenLLMetry](/documentation/observability/openllmetry/) write around `qdrant-client` calls. Point either one's OTLP exporter at cetra.

## Usage

Create an `sk-cetra-...` API key in your cetra project. In the samples, replace `<CETRA_URL>` with `https://eu1.cetra.sh` on cetra Cloud or `http://localhost:8080` for a self-hosted server, and `<SK_CETRA_KEY>` with the key.

### OpenLIT

```bash
pip install openlit qdrant-client
```

```python
import openlit

openlit.init(
    otlp_endpoint="<CETRA_URL>",
    otlp_headers="Authorization=Bearer <SK_CETRA_KEY>",
    disable_metrics=True,
    disabled_instrumentors=["httpx", "requests", "urllib3", "aiohttp"],
)
```

`disabled_instrumentors` keeps OpenLIT's HTTP client instrumentors from adding a child span to each call.

### OpenLLMetry

```bash
pip install opentelemetry-sdk opentelemetry-exporter-otlp-proto-http opentelemetry-instrumentation-qdrant qdrant-client
```

```shell
export OTEL_EXPORTER_OTLP_ENDPOINT="<CETRA_URL>"
export OTEL_EXPORTER_OTLP_HEADERS="Authorization=Bearer%20<SK_CETRA_KEY>"
```

```python
from opentelemetry import trace
from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter
from opentelemetry.instrumentation.qdrant import QdrantInstrumentor
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor

provider = TracerProvider()
provider.add_span_processor(BatchSpanProcessor(OTLPSpanExporter()))
trace.set_tracer_provider(provider)
QdrantInstrumentor().instrument(tracer_provider=provider)
```

## What you see in cetra

Each Qdrant operation is one span. A read, such as `query_points`, `search`, or `scroll`, is a `retriever` span, and a write, such as an upsert, delete, or collection creation, is a plain span. The spans carry the counts and summaries the instrumentation writes, such as the number of vectors written and the top k. No vectors, documents, or results reach the span's input or output.

OpenLIT reads the collection name from keyword arguments only, so pass `collection_name=` to see the collection in the span name.

## Further Reading

- [cetra vector database guide](https://cetra.sh/docs/integrations/vector-databases/)
- [Sending OpenTelemetry to cetra](https://cetra.sh/docs/get-started/instrument/)
