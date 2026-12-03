---
section: signup-form
weight: 30
id: form
layout: waitlist
# The site's waitlist form (HubSpot), as the old page's; the fields under `form` are its fields in the kit's look,
# for the Markdown output and the catalog.
hubspot: { region: eu1, portalId: "139603372", formId: d6d6762f-af5c-4926-8019-7317d3c970e3 }
header:
  title: Join the Waitlist
form:
  fields:
  - name: email
    label: Email
    type: email
    required: true
  - name: firstname
    label: First name
    type: text
    required: true
    half: true
  - name: lastname
    label: Last name
    type: text
    required: true
    half: true
  - name: company
    label: Company
    type: text
  - name: what_are_you_building
    label: What are you building?
    type: textarea
    required: true
    placeholder: 'For example: a research assistant where each customer uploads their own documents and searches only their own data.'
  - name: is_your_workload_multitenant
    label: Is your workload multi-tenant?
    type: select
    options:
    - 'Yes'
    - 'No'
  - name: vectors_in_your_largest_collection
    label: Vectors in your largest collection
    type: select
    options:
    - Under 100,000
    - 100,000 to 1 million
    - 1 million to 10 million
    - More than 10 million
  - name: where_do_you_run_vector_search_today
    label: Where do you run vector search today?
    type: select
    required: true
    options:
    - Qdrant open source (self-hosted)
    - Qdrant Cloud
    - Another vector search engine
    - Nowhere yet, still evaluating
  - name: communications
    label: I agree to receive other communications from Qdrant.
    type: checkbox
  submit: Join Waitlist
  note: We care about your privacy. Learn how we handle your data in our Privacy Policy.
---
