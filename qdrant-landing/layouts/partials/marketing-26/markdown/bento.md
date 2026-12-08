{{- /* bento as Markdown: the checklist, then each tile's caption; or, for cards, each card's title, tag, text, and
       link. With no header, the cards' label is the H2. */ -}}
{{ with .header }}{{ partial "marketing-26/markdown/_header.md" . }}{{ else }}{{ with .label }}## {{ . }}{{ end }}{{ end }}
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
{{- with .tag }}

{{ . }}
{{- end }}
{{- with .text }}

{{ . }}
{{- end }}
{{- with .link }}

[{{ .label }}]({{ .href }})
{{- end }}
{{- end }}
