{{- /* bento as Markdown: the checklist and its link, then each tile's caption, or a rich tile's title, text, items, and link; or, for cards, each card's title, tag, text, and
       link. With no header, the cards' label is the H2. */ -}}
{{ with .header }}{{ partial "marketing-26/markdown/_header.md" . }}{{ else }}{{ with .label }}## {{ . }}{{ end }}{{ end }}
{{ with .list }}
{{- with .title }}### {{ . }}
{{ end }}
{{- range .items }}
- {{ . }}
{{- end }}
{{- with .link }}

[{{ .label }}]({{ .href }})
{{- end }}
{{ end }}
{{- range .tiles }}
{{- if or .text .items .link }}

### {{ .title }}
{{- with .text }}

{{ . }}
{{- end }}
{{- with .items }}
{{ range . }}
- {{ . }}
{{- end }}
{{- end }}
{{- with .link }}

[{{ .label }}]({{ .href }})
{{- end }}
{{- else }}
- {{ .title }}
{{- end }}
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
