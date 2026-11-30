{{- /* logo-cloud as Markdown: the customers by name, linked to their case studies. */ -}}
{{ with .label }}{{ . }}:
{{ end }}
{{- range .logos }}
- {{ if .href }}[{{ .name }}]({{ .href }}){{ else }}{{ .name }}{{ end }}
{{- end }}
{{ with .action }}
[{{ .label }}]({{ .href }})
{{ end }}
