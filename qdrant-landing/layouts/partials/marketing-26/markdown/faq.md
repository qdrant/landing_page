{{- /* faq as Markdown: each question as a heading, its answer under it. */ -}}
{{ partial "marketing-26/markdown/_header.md" .header }}
{{ range .items }}
### {{ .question }}
{{ with .answer }}
{{ . }}
{{ end }}
{{ end }}
