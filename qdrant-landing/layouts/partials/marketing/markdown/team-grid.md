{{- /* team-grid as Markdown: each person's name in bold and their role. */ -}}
{{ partial "marketing/markdown/_header.md" .header }}
{{ range .people }}
- **{{ .name }}**, {{ .role }}
{{- end }}
