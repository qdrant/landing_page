{{- /* hero as Markdown: the page's H1, its text, and its actions as links. */ -}}
# {{ .title }}
{{ with .description }}
{{ . }}
{{ end }}
{{- with .primary }}
- [{{ .label }}]({{ .href }})
{{- end }}
{{- with .secondary }}
- [{{ .label }}]({{ .href }})
{{- end }}
{{ with .note }}
{{ .text }}{{ with .link }} [{{ .label }}]({{ .href }}){{ end }}{{ with .after }} {{ . }}{{ end }}
{{ end }}
