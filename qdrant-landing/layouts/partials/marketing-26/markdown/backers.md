{{- /* backers as Markdown: the heading, the investors' names, then the funding stories. */ -}}
{{ partial "marketing-26/markdown/_header.md" .header }}
{{ range .investors }}
- {{ .name }}
{{- end }}
{{ with .links }}
{{ range . }}
- [{{ .label }}]({{ .href }})
{{- end }}
{{ end }}
