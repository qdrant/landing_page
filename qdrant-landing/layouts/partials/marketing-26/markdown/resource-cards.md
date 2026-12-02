{{- /* resource-cards as Markdown: each resource as a link with its tag (type and topic), its line, and its facts. */ -}}
{{ with .header }}{{ partial "marketing-26/markdown/_header.md" . }}{{ end }}
{{ range .items }}
- [{{ .title }}]({{ .href }}) ({{ .type }}{{ with .topic }} / {{ . }}{{ end }}){{ with .text }}: {{ . }}{{ end }}
{{- range .meta }}
  - {{ with .label }}{{ . }}: {{ end }}{{ .value }}
{{- end }}
{{- end }}
