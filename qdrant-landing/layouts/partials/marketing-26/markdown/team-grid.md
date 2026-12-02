{{- /* team-grid as Markdown: each person's name in bold and their role. */ -}}
{{ partial "marketing-26/markdown/_header.md" .header }}
{{ range .people }}
- **{{ .name }}**, {{ .role }}
{{- end }}
