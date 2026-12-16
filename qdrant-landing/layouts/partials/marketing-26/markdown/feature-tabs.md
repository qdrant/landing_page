{{- /* feature-tabs as Markdown: every tab as a feature, in order (the tabs are only a way to show them), then the
       facts as a list. */ -}}
{{ with .header }}{{ partial "marketing-26/markdown/_header.md" . }}{{ end }}
{{ range .items }}
{{ partial "marketing-26/markdown/_feature.md" . }}
{{ end }}
{{ with .facts }}
{{ range . }}
- **{{ .title }}**: {{ .text }}
{{- end }}
{{ end }}
