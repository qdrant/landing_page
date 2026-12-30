---
title: "{{ replace .Name "-" " " | title }}"
nav_title: "{{ replace .Name "-" " " | title }}"
short_description: "Describe the working result."
date: {{ .Date }}
draft: true
partition: learn
weight: 10
tutorial_style: interactive
stack:
  - Python
---

{{ "{{<" }} im kind="hero"
    eyebrow="Tutorial"
    lead="Describe the problem and what the reader will build."
>}}

<!-- Optional: add an im frame with sample results, a code card, or an island with a fallback image. -->

{{ "{{<" }} im kind="end-hero" >}}

{{ "{{<" }} im kind="section" id="goals" eyebrow="Overview" title="What You Will Build" compact=true >}}

Explain what the reader will build and which decision the results will help them make.

{{ "{{<" }} im kind="end-section" >}}

{{ "{{<" }} im kind="section" id="setup" eyebrow="Step 1" title="Set Up" compact=true >}}

{{ "{{<" }} web-only >}}
Choose how you want to follow along.
{{ "{{<" }} /web-only >}}

{{ "{{<" }} agents-only >}}
Ask whether to use Qdrant Cloud or local Docker unless the reader already chose. Follow only that setup. Skip all Docker commands for Cloud. If setup or a query fails, consult [Qdrant Advisor](https://skills.qdrant.tech/meta/qdrant-advisor/SKILL.md) to troubleshoot.
{{ "{{<" }} /agents-only >}}

{{ "{{<" }} tabs >}}
{{ "{{<" }} tab label="Browser" >}}
{{ "{{<" }} web-only >}}
Explain what the reader can try directly on the page.
{{ "{{<" }} /web-only >}}
{{ "{{<" }} /tab >}}

{{ "{{<" }} tab label="Coding agent" >}}
{{ "{{<" }} web-only >}}
Copy the prompt into your coding agent's chat. It will ask whether you want to use Qdrant Cloud or run Qdrant locally.

<!-- Insert the prompt shortcode here. Create its file in documentation/headless/prompts/ with the full tutorial index.md URL. Ask the agent to explain what changes, why it matters, and how to apply it to the reader's data. See the README. -->

If your agent can't open the link, use **Copy as Markdown** at the top of the page.
{{ "{{<" }} /web-only >}}
{{ "{{<" }} /tab >}}

{{ "{{<" }} tab label="Qdrant Cloud" >}}
{{ "{{<" }} agents-only >}}
Describe how to use an existing cluster or provision a free one with approval through Cloud MCP or qcloud. Cover sign-in, billing, readiness, and how to supply a Database API key privately.
{{ "{{<" }} /agents-only >}}

Link to the [Cloud Quickstart](/documentation/cloud-quickstart/) and show how to configure the cluster endpoint and Database API key.
{{ "{{<" }} /tab >}}

{{ "{{<" }} tab label="Local Qdrant" >}}
Show how to start the local server.

{{ "{{<" }} agents-only >}}
Describe how to assemble and run the snippets, including the expected output.
{{ "{{<" }} /agents-only >}}

Include prerequisites, runnable setup snippets, and a verification step.
{{ "{{<" }} /tab >}}
{{ "{{<" }} /tabs >}}

{{ "{{<" }} im kind="end-section" >}}

{{ "{{<" }} im kind="section" id="query" eyebrow="Step 2" title="Run the Query" compact=true >}}

Use code-snippet for a static example or an island with liveSnippet for editable code.

{{ "{{<" }} im kind="end-section" >}}

{{ "{{<" }} im kind="section" id="check" eyebrow="Step 3" title="Check the Result" compact=true >}}

<!-- Optional comparison. Keep the explanation first for mobile and Markdown. -->

{{ "{{<" }} im kind="cells" cols=2 >}}

{{ "{{<" }} im kind="cell" pairs=true >}}

**What changed.** Explain how the result differs from the baseline.

**What it means.** Explain which setting the reader should try next and why.

{{ "{{<" }} im kind="end-cell" >}}

{{ "{{<" }} im kind="cell" >}}

{{ "{{<" }} im kind="frame" >}}

### Expected results

| Setting | Result |
| --- | --- |
| Baseline | Replace with measured output |
| Alternative | Replace with measured output |

{{ "{{<" }} im kind="end-frame" >}}

{{ "{{<" }} im kind="end-cell" >}}

{{ "{{<" }} im kind="end-cells" >}}

{{ "{{<" }} im kind="end-section" >}}

{{ "{{<" }} im kind="section" id="next" eyebrow="Next steps" title="Use Your Own Data" sub=true compact=true >}}

Explain what changes when readers use their own data.

{{ "{{<" }} im kind="end-section" >}}
