{{- /* partner-directory as Markdown: each category as a heading with its line, then its partners, linked where the
       site links them. The layout doesn't change the text. */ -}}
{{ partial "marketing-26/markdown/_header.md" .header }}
{{ range .groups }}
### {{ .title }}

{{ .text }}
{{ range .partners }}
- **{{ .name }}**: {{ .text }}{{ with .link }} [{{ .label }}]({{ .href }}){{ end }}
{{- end }}
{{ end }}
