{{- /* community-channels as Markdown: the heading and its action, then each program or channel with its link. */ -}}
{{ partial "marketing-26/markdown/_header.md" .header }}
{{ range .items }}
### {{ .title }}

{{ .text }}
{{ with .link }}
[{{ .label }}]({{ .href }})
{{ end }}
{{- end }}
