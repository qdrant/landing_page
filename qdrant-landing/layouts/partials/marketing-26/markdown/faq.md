{{- /* faq as Markdown: each question as a heading, its answer under it; with categories, each category as a heading
       over its questions. */ -}}
{{ partial "marketing-26/markdown/_header.md" .header }}
{{ range .items }}
### {{ .question }}
{{ with .answer }}
{{ . }}
{{ end }}
{{- with .list }}
{{ range . }}
- {{ . }}
{{- end }}
{{ end }}
{{ end }}
{{- range .categories }}
### {{ .label }}
{{ range .items }}
#### {{ .question }}
{{ with .answer }}
{{ . }}
{{ end }}
{{- with .list }}
{{ range . }}
- {{ . }}
{{- end }}
{{ end }}
{{ end }}
{{- end }}
