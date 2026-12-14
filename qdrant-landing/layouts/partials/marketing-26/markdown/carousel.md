{{- /* carousel as Markdown: the heading, then every item in order, as feature-grid's. */ -}}
{{ with .header }}{{ partial "marketing-26/markdown/_header.md" . }}{{ end }}
{{ range .items }}
{{ partial "marketing-26/markdown/_feature.md" . }}
{{ end }}
