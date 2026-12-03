{{- /* Body in partials/markdown-page/marketing.md. Order matches marketing/qdrant-cloud/list.html. Rendered once, then published at index.md and its /path.md alias. */ -}}
{{- $order := slice "qdrant-cloud-hero" "qdrant-cloud-why-qdrant" "qdrant-cloud-customers" "qdrant-cloud-capabilities" "qdrant-cloud-dev-experience" "qdrant-cloud-pricing" "qdrant-cloud-resources" "qdrant-cloud-faq" "qdrant-cloud-cta" -}}
{{- $out := partial "markdown-page/marketing.md" (dict "page" . "order" $order) -}}
{{- partial "markdown-alias.html" (dict "page" . "content" $out) -}}
{{- $out -}}
