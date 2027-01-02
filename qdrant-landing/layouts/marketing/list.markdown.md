{{- /* Markdown output of a marketing page: its sections as Markdown (partials/markdown-page/marketing.md).
       Rendered once, then published at index.md and its /path.md alias. */ -}}
{{- $out := partial "markdown-page/marketing.md" . -}}
{{- partial "markdown-alias.html" (dict "page" . "content" $out) -}}
{{- $out -}}
