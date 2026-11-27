{{- /* feature-grid as Markdown. */ -}}
{{ with .header }}{{ partial "marketing-26/markdown/_header.md" . }}{{ end }}
{{ range .items }}
{{ partial "marketing-26/markdown/_feature.md" . }}
{{ end }}
