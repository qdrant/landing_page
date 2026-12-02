{{- /* security-compliance as Markdown: the heading, the controls (each a heading with its line, tier, and link) or the
       checklist, then the Trust Center with its certifications. */ -}}
{{ partial "marketing-26/markdown/_header.md" .header }}
{{ range .features }}
### {{ .title }}
{{ with .tag }}
*{{ . }}*
{{ end }}
{{ .text }}
{{ with .link }}
[{{ .label }}]({{ .href }})
{{ end }}
{{ end }}
{{- with .checklist }}
{{ range . }}
- {{ . }}
{{- end }}
{{ end }}
{{- with .compliance }}
{{ with .title }}### {{ . }}
{{ end }}
{{- with .text }}
{{ . }}
{{ end }}
Certifications: {{ range $i, $b := $.badges }}{{ if $i }}, {{ end }}{{ $b.name }}{{ end }}.

[{{ .action.label }}]({{ .action.href }})
{{- end }}
