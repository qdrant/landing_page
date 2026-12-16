{{- /* not-found as Markdown: the message as the page's H1, the help line with its links, and the actions. */ -}}
# {{ .title }}
{{ with .help }}
{{ range . }}{{ if reflect.IsMap . }}[{{ .label }}]({{ .href }}){{ else }}{{ . }}{{ end }}{{ end }}
{{ end }}
{{- with .primary }}
- [{{ .label }}]({{ .href }})
{{- end }}
{{- with .secondary }}
- [{{ .label }}]({{ .href }})
{{- end }}
