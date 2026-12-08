{{- /* logo-cloud as Markdown: the intro as a heading, then the customers by name, linked to their case studies. */ -}}
{{ with .intro }}## {{ . }}

{{ end }}
{{- with .label }}{{ . }}:
{{ end }}
{{- range .logos }}
- {{ if .href }}[{{ .name }}]({{ .href }}){{ else }}{{ .name }}{{ end }}
{{- end }}
{{ with .action }}
[{{ .label }}]({{ .href }})
{{ end }}
