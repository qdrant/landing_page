{{- /* A section's heading block as Markdown. */ -}}
{{- with . -}}
## {{ .title }}
{{ with .description }}
{{ . }}
{{ end }}
{{- with .action }}
[{{ .label }}]({{ .href }})
{{ end }}
{{- end -}}
