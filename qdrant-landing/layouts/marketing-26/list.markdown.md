{{- /* Markdown output of a marketing-26 page: its sections as Markdown (partials/markdown-page/marketing-26.md).
       Rendered once, then published at index.md and its /path.md alias. */ -}}
{{- $out := partial "markdown-page/marketing-26.md" . -}}
{{- partial "markdown-alias.html" (dict "page" . "content" $out) -}}
{{- $out -}}
