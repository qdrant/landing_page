---
section: faq
weight: 50
layout: split
header:
  title: FAQs
items:
- question: Does Qdrant have access to my data in Hybrid Cloud?
  answer: 'In Hybrid Cloud, your data plane runs inside your own Kubernetes environment. Qdrant Cloud receives operational metadata only: cluster health and resource usage, your Kubernetes configuration, and collection names and counts. No user data leaves your environment.'
- question: What Kubernetes distributions does Hybrid Cloud support?
  answer: Hybrid Cloud requires a standard-compliant Kubernetes cluster. AWS EKS, Google GKE, and Azure AKS all qualify, as does any other conformant distribution.
- question: Who is responsible for Kubernetes operations and storage in Hybrid Cloud?
  answer: You are responsible for the Kubernetes environment, storage provisioning, and load balancer. Qdrant is responsible for the control plane, the Kubernetes Operator, delivery of Qdrant container images to your cluster, and correct configuration and management of your Qdrant clusters.
- question: Can I manage Hybrid Cloud clusters from the same console as fully managed clusters?
  answer: Yes. Hybrid Cloud clusters are provisioned and managed from the Qdrant Cloud Console at cloud.qdrant.io, the same interface used for fully managed deployments. To begin setup, open the console and follow the Hybrid Cloud enrollment flow.
- question: How do I choose where my Hybrid Cloud cluster runs?
  answer: When creating a cluster, you select your registered Hybrid Cloud environment as the deployment target, the same way you would choose a cloud region for a fully managed cluster. This lets you place data in a specific cloud account and region to meet residency requirements.
---
