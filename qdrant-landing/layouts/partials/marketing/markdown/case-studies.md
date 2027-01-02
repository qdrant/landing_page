{{- /* case-studies as Markdown. */ -}}
{{ with .header }}{{ partial "marketing/markdown/_header.md" . }}{{ end }}
{{ with .story }}
### {{ .company }}
{{ with .summary }}
{{ . }}
{{ end }}
{{- range .metrics }}
- **{{ .value }}** {{ .label }}
{{- end }}
[{{ .link.label }}]({{ .link.href }})
{{ end }}
{{- range .items }}
### {{ .company }}

**{{ .metric }}**{{ with .metricLabel }} {{ . }}{{ end }}

{{ .text }}

[{{ .link.label }}]({{ .link.href }})
{{ end }}
