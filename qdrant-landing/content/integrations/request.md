---
# The site's HubSpot form, as the old page's; the fields under `form` are its fields in the kit's look, for the
# Markdown output and the catalog.
section: contact
weight: 30
id: request-integration
titleAs: h2
hubspot: { region: eu1, portalId: "139603372", formId: "2dac74a7-c3bc-4cca-b575-e88db1f7499e" }
title: Request an integration
description: "Missing a tool you rely on, or building one that should work with Qdrant? Tell us which one and we'll get back to you."
form:
  fields:
  - name: "what_type_of_integration"
    label: "What brings you here?"
    type: radio
    required: true
    options: [I want to use a tool with Qdrant, I represent a technology provider]
  - name: firstname
    label: First Name
    type: text
    half: true
    required: true
  - name: lastname
    label: Last Name
    type: text
    half: true
    required: true
  - name: email
    label: Work Email
    type: email
    required: true
  - name: company
    label: Company Name
    type: text
    half: true
    required: true
  - name: jobtitle
    label: Job Title
    type: text
    half: true
  - name: category
    label: Category
    type: select
    half: true
    required: true
    options:
    - Embeddings
    - Framework
    - Data management / pipelines
    - Platform / low code
    - Observability
    - Other
  - name: "tool_or_product_name"
    label: Tool or product name
    type: text
    half: true
  submit: Submit
---
