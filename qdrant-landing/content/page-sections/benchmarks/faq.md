---
# The kit's benchmarksFaq.
section: faq
weight: 60
id: faq
header:
  title: FAQ
items:
- question: How are these benchmarks run?
  answer: "On public datasets with real user queries, scored against human labels or exact ground truth; anything generated, like a price field, is stated. Speed is reported at a stated recall, the same for every engine. Each engine is tuned from its own documentation, and the configurations are published."
- question: What does every entry state?
  answer: "The engine versions, the hardware, the dataset and the date. Where a result has limits, or another engine comes out ahead, the entry says so next to the result. A second engineer checks the configuration and every number before an entry is published."
- question: Are these benchmarks biased?
  answer: "Probably, yes. We did our best to be objective, and we publish everything needed to check us: harness, configurations, raw results. If you find a flaw, open an issue and we will address it."
- question: How do I report a mistake?
  answer: "Open an issue on the vector-db-benchmark repository with the result, what you think is wrong, and how you checked. We rerun it and publish the correction."
- question: Can I benchmark Qdrant on my own data?
  answer: "Yes. The datasets and harnesses above are open: Supernova covers ground truth, loading and load generation, and vector-db-benchmark runs the searches. A step-by-step guide to benchmarking on your own data is in the works."
- question: Can I benchmark Qdrant myself and publish the results?
  answer: "Yes. Qdrant is Apache 2.0 licensed with no benchmark restriction clause. You do not need our permission. If you publish a serious independent evaluation, tell us and we will consider adding it to the log."
- question: How do entries get on this page?
  answer: "Any Qdrant team can submit an entry. It needs the version, hardware, dataset, a command to reproduce, raw data, and its limits. A second engineer reviews it before it is published. Third-party results are added with a link to the authors' own report."
---
