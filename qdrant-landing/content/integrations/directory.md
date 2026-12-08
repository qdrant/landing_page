---
# label: the section's name for screen readers (the page header's title), which our partial needs
# when there is no header; the kit's section has neither.
section: integrations-directory
weight: 20
label: Integrations
allLabel: All
categories: [Embeddings, Frameworks, Data Management, Platforms, Observability]
searchPlaceholder: Search integrations
emptyText: No integrations match your search.
items:
- name: Amazon Bedrock
  category: Embeddings
  text: Embed text with Amazon Titan Text Embeddings V2 and images with Amazon Nova Multimodal Embeddings on Amazon Bedrock, then search them in Qdrant.
  href: "/documentation/embeddings/bedrock/"
  logo: integrations/bedrock
- name: Cohere
  category: Embeddings
  text: Embed text and images with Cohere Embed v5 and v4 models and search them in Qdrant, directly or through Qdrant Cloud Inference.
  href: "/documentation/embeddings/cohere/"
  logo: integrations/cohere
- name: FastEmbed
  category: Embeddings
  text: "Browse FastEmbed's supported dense, sparse, image, and multivector embedding models, with dimensions, licenses, and links to setup guides."
  href: "/documentation/embeddings/fastembed/"
  logo: integrations/fastembed
- name: Gemini
  category: Embeddings
  text: Embed text, images, video, audio, and PDFs with Google gemini-embedding-2 and search them in Qdrant, with adjustable vector dimensions.
  href: "/documentation/embeddings/gemini/"
  logo: integrations/gemini
- name: Jina AI
  category: Embeddings
  text: Embed text, images, video, audio, and PDFs with Jina AI jina-embeddings-v5 models and search them in Qdrant, through Qdrant Cloud Inference.
  href: "/documentation/embeddings/jina-embeddings/"
  logo: integrations/jina-embeddings
- name: Mistral
  category: Embeddings
  text: Embed text with Mistral Embed and code with Codestral Embed, then search the vectors in Qdrant, directly or through Qdrant Cloud Inference.
  href: "/documentation/embeddings/mistral/"
  logo: integrations/mistral
- name: Mixedbread
  category: Embeddings
  text: Run Mixedbread mxbai embedding models with sentence-transformers or on Qdrant Cloud Inference, and search the vectors in Qdrant.
  href: "/documentation/embeddings/mixedbread/"
- name: Nomic
  category: Embeddings
  text: Embed text and images with nomic-embed-text-v1.5 and nomic-embed-vision-v1.5 through the Nomic API or FastEmbed, and search them in Qdrant.
  href: "/documentation/embeddings/nomic/"
  logo: integrations/nomic
- name: NVIDIA
  category: Embeddings
  text: Embed text and images with NVIDIA Nemotron models through the NVIDIA API or a self-hosted NIM, then store and search the vectors in Qdrant.
  href: "/documentation/embeddings/nvidia/"
  logo: integrations/nvidia
- name: Ollama
  category: Embeddings
  text: Embed documents and queries locally with Ollama models such as qwen3-embedding and embeddinggemma-2, and search them in Qdrant.
  href: "/documentation/embeddings/ollama/"
  logo: integrations/ollama
- name: OpenAI
  category: Embeddings
  text: Embed documents and queries with OpenAI text-embedding-3 models and search them in Qdrant, directly or through Qdrant Cloud Inference.
  href: "/documentation/embeddings/openai/"
  logo: integrations/openai
- name: Qdrant Cloud Inference
  category: Embeddings
  text: Generate dense, sparse, multivector, and image embeddings in Qdrant Cloud, or route to OpenAI, Cohere, Jina AI, and OpenRouter.
  href: "/documentation/embeddings/qdrant-cloud-inference/"
  logo: integrations/qdrant-cloud-inference
- name: Superlinked
  category: Embeddings
  text: Serve dense, sparse, and ColBERT embeddings from the Superlinked Inference Engine (SIE) and search them in Qdrant, including hybrid search.
  href: "/documentation/embeddings/superlinked/"
  logo: integrations/superlinked
- name: TwelveLabs
  category: Embeddings
  text: Embed video, audio, images, and text with TwelveLabs Marengo 3.5 in one vector space, and run cross-modal search over the vectors in Qdrant.
  href: "/documentation/embeddings/twelvelabs/"
  logo: integrations/twelvelabs
- name: Upstage
  category: Embeddings
  text: Embed documents and queries with Upstage solar-embedding-2 passage and query models through the OpenAI SDK, and search them in Qdrant.
  href: "/documentation/embeddings/upstage/"
  logo: integrations/upstage
- name: Voyage AI
  category: Embeddings
  text: Embed text and images with Voyage AI voyage-4 and voyage-multimodal-3.5 models and search them in Qdrant, or run voyage-4-nano locally.
  href: "/documentation/embeddings/voyage/"
  logo: integrations/voyage
- name: Agno
  category: Frameworks
  text: Power Agno multi-agent systems with Qdrant as the vector knowledge base for fast retrieval, memory, and tool-augmented agent workflows.
  href: "/documentation/frameworks/agno/"
  logo: integrations/agno
- name: AutoGen
  category: Frameworks
  text: Build multi-agent RetrieveChat workflows with Microsoft AutoGen and Qdrant, giving cooperating agents fast vector search over your documents.
  href: "/documentation/frameworks/autogen/"
- name: AWS Lakechain
  category: Frameworks
  text: Stream document embeddings from AWS Project Lakechain pipelines into Qdrant collections using the Qdrant storage connector and AWS CDK.
  href: "/documentation/frameworks/lakechain/"
  logo: integrations/lakechain
- name: CamelAI
  category: Frameworks
  text: Use Qdrant as the vector storage backend in CAMEL-AI to ingest, retrieve, and reason over data inside LLM-based agents.
  href: "/documentation/frameworks/camel/"
  logo: integrations/camel
- name: Cheshire Cat
  category: Frameworks
  text: Run Cheshire Cat agents on Qdrant as the default vector memory, taking advantage of collection aliases, quantization, and snapshots.
  href: "/documentation/frameworks/cheshire-cat/"
  logo: integrations/cheshire-cat
- name: Cognee
  category: Frameworks
  text: "Pair Qdrant's vector breadth with Cognee's graph precision to give agents semantic memory grounded in entities, relationships, and time."
  href: "/documentation/frameworks/cognee/"
  logo: integrations/cognee
- name: CrewAI
  category: Frameworks
  text: "Back CrewAI's short-term and entity memory with Qdrant so role-playing agents can recall context, relationships, and past interactions reliably."
  href: "/documentation/frameworks/crewai/"
- name: Dagster
  category: Frameworks
  text: Orchestrate AI data pipelines in Dagster with the Qdrant resource to ingest, embed, and query vector collections from declarative assets.
  href: "/documentation/frameworks/dagster/"
  logo: integrations/dagster
- name: DeepEval
  category: Frameworks
  text: Evaluate Qdrant-backed RAG pipelines with DeepEval, scoring answer relevancy, faithfulness, hallucination, and contextual precision against your retrieval results.
  href: "/documentation/frameworks/deepeval/"
  logo: integrations/deepeval
- name: Dynamiq
  category: Frameworks
  text: Add Qdrant as a writer, retriever, or agent memory inside Dynamiq Gen AI workflows to orchestrate RAG and tool-using LLM agents.
  href: "/documentation/frameworks/dynamiq/"
  logo: integrations/dynamiq
- name: Feast
  category: Frameworks
  text: Use Qdrant as the online vector store in Feast to serve embedding features and similarity lookups in production ML systems at scale.
  href: "/documentation/frameworks/feast/"
  logo: integrations/feast
- name: FiftyOne
  category: Frameworks
  text: Run image and text similarity search over computer vision datasets in FiftyOne, backed by Qdrant for fast vector retrieval.
  href: "/documentation/frameworks/fifty-one/"
- name: Firebase Genkit
  category: Frameworks
  text: Build production AI apps with Firebase Genkit using Qdrant for indexing and semantic retrieval via the official Qdrant Genkit plugin.
  href: "/documentation/frameworks/genkit/"
  logo: integrations/genkit
- name: Google ADK
  category: Frameworks
  text: Connect Google Agent Development Kit agents to Qdrant via the Qdrant MCP Server for semantic memory, retrieval, and tool-augmented reasoning.
  href: "/documentation/frameworks/google-adk/"
  logo: integrations/google-adk
- name: Haystack
  category: Frameworks
  text: Build generative AI, QA, and semantic search systems in Haystack with the Qdrant document store, including support for quantization and advanced indexing.
  href: "/documentation/frameworks/haystack/"
  logo: integrations/haystack
- name: HoneyHive
  category: Frameworks
  text: Trace and evaluate Qdrant-powered RAG pipelines in HoneyHive to monitor latency, retrieval quality, and embedding performance in production.
  href: "/documentation/frameworks/honeyhive/"
  logo: integrations/honeyhive
- name: LangChain
  category: Frameworks
  text: Build LangChain apps with Qdrant as the vector store, supporting dense, sparse, and hybrid retrieval for semantic search and RAG.
  href: "/documentation/frameworks/langchain/"
  logo: integrations/langchain
- name: LangChain4j
  category: Frameworks
  text: Use Qdrant as the embedding store in LangChain4j to build context-aware AI applications in Java with full semantic retrieval support.
  href: "/documentation/frameworks/langchain4j/"
- name: LangGraph
  category: Frameworks
  text: Add Qdrant retrieval nodes to LangGraph workflows in Python or JavaScript to ground stateful, multi-actor agent applications in your data.
  href: "/documentation/frameworks/langgraph/"
  logo: integrations/langgraph
- name: LlamaIndex
  category: Frameworks
  text: Index and retrieve private data in LlamaIndex with Qdrant as the vector store, augmenting LLMs with grounded context from your documents.
  href: "/documentation/frameworks/llama-index/"
- name: Mastra
  category: Frameworks
  text: Add Qdrant as the vector store in Mastra TypeScript AI apps to power RAG, agents, workflows, and evaluations on local or serverless deployments.
  href: "/documentation/frameworks/mastra/"
  logo: integrations/mastra
- name: Mem0
  category: Frameworks
  text: "Power Mem0's self-improving memory layer with Qdrant to give chatbots and AI assistants personalized, long-lasting recall of user preferences."
  href: "/documentation/frameworks/mem0/"
  logo: integrations/mem0
- name: Microsoft GraphRAG
  category: Frameworks
  text: Plug Qdrant in as a custom vector store for Microsoft GraphRAG to combine knowledge-graph indexing with fast vector retrieval.
  href: "/documentation/frameworks/microsoft-graphrag/"
- name: Microsoft NLWeb
  category: Frameworks
  text: Add natural language interfaces to websites with Microsoft NLWeb backed by Qdrant as the vector store for embedding storage and context retrieval.
  href: "/documentation/frameworks/nlweb/"
- name: Neo4j GraphRAG
  category: Frameworks
  text: "Run GraphRAG with Neo4j and Qdrant — vector search in Qdrant retrieves candidates that the Neo4j knowledge graph turns into grounded answers."
  href: "/documentation/frameworks/neo4j-graphrag/"
  logo: integrations/neo4j-graphrag
- name: Rig-rs
  category: Frameworks
  text: Build scalable LLM apps in Rust with Rig and use Qdrant as the vector store for semantic ingestion, retrieval, and RAG workflows.
  href: "/documentation/frameworks/rig-rs/"
  logo: integrations/rig-rs
- name: RocketRide
  category: Frameworks
  text: "Build RAG pipelines and AI agents with RocketRide's multithreaded C++ runtime and Qdrant for vector search, retrieval, and memory."
  href: "/documentation/frameworks/rocketride/"
  logo: integrations/rocketride
- name: Semantic-Router
  category: Frameworks
  text: Route LLM and agent requests by semantic meaning using Semantic-Router with Qdrant as the vector index for fast, embedding-based decisions.
  href: "/documentation/frameworks/semantic-router/"
- name: SmolAgents
  category: Frameworks
  text: Pair Hugging Face SmolAgents with Qdrant retrieval to build code-writing agents that query vector collections through reusable tools.
  href: "/documentation/frameworks/smolagents/"
  logo: integrations/smolagents
- name: Spring AI
  category: Frameworks
  text: Add Qdrant as the vector store in Spring AI Java apps to power semantic search and RAG with Spring Boot configuration and starter packages.
  href: "/documentation/frameworks/spring-ai/"
  logo: integrations/spring-ai
- name: Stanford DSPy
  category: Frameworks
  text: Use Qdrant as the retrieval model in Stanford DSPy programs to ground prompting, reasoning, and self-improving LLM pipelines in your data.
  href: "/documentation/frameworks/dspy/"
  logo: integrations/dspy
- name: Swiftide
  category: Frameworks
  text: Build streaming indexing and querying pipelines in Rust with Swiftide using Qdrant as the vector store for dense and hybrid retrieval.
  href: "/documentation/frameworks/swiftide/"
  logo: integrations/swiftide
- name: Sycamore
  category: Frameworks
  text: Process complex unstructured documents with Sycamore and write or read embeddings against Qdrant collections for GenAI and RAG analytics.
  href: "/documentation/frameworks/sycamore/"
  logo: integrations/sycamore
- name: Testcontainers
  category: Frameworks
  text: Spin up disposable Qdrant instances inside integration tests with Testcontainers modules for Java, Go, Node.js, Python, and .NET.
  href: "/documentation/frameworks/testcontainers/"
- name: txtai
  category: Frameworks
  text: Use Qdrant as the embedding backend for txtai semantic applications, powering similarity search over Transformer-based neural embeddings.
  href: "/documentation/frameworks/txtai/"
- name: Vanna.AI
  category: Frameworks
  text: Train Vanna.AI text-to-SQL agents with Qdrant as the RAG vector store to generate accurate SQL queries grounded in your database schema and docs.
  href: "/documentation/frameworks/vanna-ai/"
  logo: integrations/vanna-ai
- name: VectaX - Mirror Security
  category: Frameworks
  text: "Secure vector search in Qdrant with Mirror Security VectaX — encrypt embeddings and enforce role-based access on similarity queries."
  href: "/documentation/frameworks/mirror-security/"
  logo: integrations/mirror-security
- name: VoltAgent
  category: Frameworks
  text: "Build TypeScript AI agents with VoltAgent and Qdrant retrieval, using the framework's observability dashboard to monitor agent actions and tool calls."
  href: "/documentation/frameworks/voltagent/"
- name: Airbyte
  category: Data Management
  text: Replicate data into Qdrant with Airbyte to power vector search pipelines from hundreds of source connectors with minimal code.
  href: "/documentation/data-management/airbyte/"
  logo: integrations/airbyte
- name: Apache Airflow
  category: Data Management
  text: "Schedule and monitor Qdrant ingestion workflows with Apache Airflow's Python-native DAGs and provider hooks for vector pipelines."
  href: "/documentation/data-management/airflow/"
  logo: integrations/airflow
- name: Apache Spark
  category: Data Management
  text: Write big-data embeddings into Qdrant from Apache Spark jobs using the Qdrant-Spark connector for distributed ingestion.
  href: "/documentation/data-management/spark/"
  logo: integrations/spark
- name: Chonkie
  category: Data Management
  text: Chunk, embed, and store text in Qdrant directly from the Chonkie SDK for fast, lightweight RAG ingestion pipelines.
  href: "/documentation/data-management/chonkie/"
- name: CocoIndex
  category: Data Management
  text: Build incremental ETL flows that transform documents into Qdrant-ready embeddings with CocoIndex for real-time AI pipelines.
  href: "/documentation/data-management/cocoindex/"
- name: Confluent Kafka
  category: Data Management
  text: Stream events from Confluent Cloud Kafka topics into Qdrant collections for real-time, event-driven vector ingestion.
  href: "/documentation/data-management/confluent/"
  logo: integrations/confluent
- name: DLT
  category: Data Management
  text: Load messy data into Qdrant with DLT, an open-source Python library for declarative, schema-aware vector ingestion.
  href: "/documentation/data-management/dlt/"
  logo: integrations/dlt
- name: InfinyOn Fluvio
  category: Data Management
  text: Stream records from InfinyOn Fluvio topics into Qdrant collections for low-latency, real-time vector ingestion.
  href: "/documentation/data-management/fluvio/"
  logo: integrations/fluvio
- name: POMA
  category: Data Management
  text: Pair POMA structure-aware document chunking with Qdrant for clean, retrieval-ready vector indexes and RAG datasets.
  href: "/documentation/data-management/poma/"
  logo: integrations/poma
- name: Redpanda Connect
  category: Data Management
  text: Build declarative, stateless streaming pipelines that sink data from Redpanda Connect into Qdrant collections.
  href: "/documentation/data-management/redpanda/"
  logo: integrations/redpanda
- name: Unstructured
  category: Data Management
  text: Preprocess documents with Unstructured and ingest the cleaned text and embeddings into Qdrant for retrieval-ready RAG datasets.
  href: "/documentation/data-management/unstructured/"
  logo: integrations/unstructured
- name: Apify
  category: Platforms
  text: Use Apify to crawl and clean web content, then load it into Qdrant for RAG and semantic search powered by the official Apify integration.
  href: "/documentation/platforms/apify/"
  logo: integrations/apify
- name: BuildShip
  category: Platforms
  text: Add semantic search to BuildShip workflows with the Qdrant integration, building AI-assisted APIs and backend automations without code.
  href: "/documentation/platforms/buildship/"
  logo: integrations/buildship
- name: Keboola
  category: Platforms
  text: Connect Keboola to Qdrant to load embeddings from your data pipelines and orchestrate vector search as part of end-to-end data operations.
  href: "/documentation/platforms/keboola/"
  logo: integrations/keboola
- name: Kotaemon
  category: Platforms
  text: Configure Kotaemon to use Qdrant as its vector store for chatting with your documents through a customizable open-source RAG UI.
  href: "/documentation/platforms/kotaemon/"
- name: Make.com
  category: Platforms
  text: Add Qdrant to Make scenarios with the official app to automate vector search and AI workflows alongside thousands of other integrations.
  href: "/documentation/platforms/make/"
  logo: integrations/make
- name: N8N
  category: Platforms
  text: Add semantic search to n8n workflows with the official Qdrant node for managing collections, indexing points, and running vector queries.
  href: "/documentation/platforms/n8n/"
  logo: integrations/n8n
- name: Pipedream
  category: Platforms
  text: Connect Qdrant to Pipedream workflows with the official app to add vector search to automations spanning thousands of APIs and data sources.
  href: "/documentation/platforms/pipedream/"
- name: Power Apps
  category: Platforms
  text: Use the Qdrant connector in Microsoft Power Apps to add vector search to custom business apps and Power Platform automation flows.
  href: "/documentation/platforms/powerapps/"
- name: PrivateGPT
  category: Platforms
  text: Configure PrivateGPT to use Qdrant as its default vector store for offline, private question-answering over your own documents.
  href: "/documentation/platforms/privategpt/"
  logo: integrations/privategpt
- name: Salesforce Mulesoft
  category: Platforms
  text: Bring vector search into Salesforce MuleSoft Anypoint by connecting Qdrant through the open-source MuleSoft Vectors connector for AI-powered integrations.
  href: "/documentation/platforms/mulesoft/"
  logo: integrations/mulesoft
- name: ToolJet
  category: Platforms
  text: Connect ToolJet to Qdrant with the marketplace plugin to build low-code business apps backed by collections, filtered search, and vector queries.
  href: "/documentation/platforms/tooljet/"
  logo: integrations/tooljet
- name: Vectorize.io
  category: Platforms
  text: Use Vectorize.io to extract data from many sources and stream embeddings into Qdrant, deploying real-time RAG pipelines that stay in sync.
  href: "/documentation/platforms/vectorize/"
- name: Datadog
  category: Observability
  text: Monitor Qdrant in Datadog with the official integration to track REST and gRPC performance, cluster readiness, and deployment health.
  href: "/documentation/observability/datadog/"
  logo: integrations/datadog
- name: New Relic
  category: Observability
  text: Monitor Qdrant in New Relic by forwarding Prometheus metrics via remote write or the OpenMetrics integration, or by sending OpenTelemetry data over OTLP.
  href: "/documentation/observability/newrelic/"
  logo: integrations/newrelic
- name: OpenLIT
  category: Observability
  text: Instrument Qdrant with OpenLIT, an OpenTelemetry-native LLM observability tool, to trace operations and surface performance insights.
  href: "/documentation/observability/openlit/"
- name: OpenLLMetry
  category: Observability
  text: Trace Qdrant operations with OpenLLMetry, the OpenTelemetry-based LLM observability toolkit from Traceloop, for end-to-end visibility.
  href: "/documentation/observability/openllmetry/"
---
