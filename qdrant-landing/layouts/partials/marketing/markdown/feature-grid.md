{{- /* feature-grid as Markdown. */ -}}
{{ with .header }}{{ partial "marketing/markdown/_header.md" . }}{{ end }}
{{ range .items }}
{{ partial "marketing/markdown/_feature.md" . }}
{{ end }}
