{{- /* page-header as Markdown: the page's H1, its line, and its actions as links. The search field opens a dialog
       that needs JS, so it has no Markdown form. */ -}}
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
