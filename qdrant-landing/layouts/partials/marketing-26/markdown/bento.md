{{- /* bento as Markdown: the checklist, then each tile's caption; or, for cards, each card's title and text. */ -}}
{{ with .header }}{{ partial "marketing-26/markdown/_header.md" . }}{{ end }}
{{ with .list }}
{{- with .title }}### {{ . }}
{{ end }}
{{- range .items }}
- {{ . }}
{{- end }}
{{ end }}
{{- range .tiles }}
- {{ .title }}
{{- end }}
{{- range .cards }}

### {{ .title }}
{{- with .text }}

{{ . }}
{{- end }}
{{- end }}
