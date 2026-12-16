{{- /* One feature as Markdown: its title, tag, text, points, and link or links. */ -}}
{{ with .title }}### {{ . }}{{ end }}
{{ with .tag }}
_{{ . }}_
{{ end }}
{{- with .text }}
{{ . }}
{{ end }}
{{- range .points }}
- {{ with .label }}{{ partial "marketing-26/markdown/_label.md" . }}{{ end }}{{ .text }}
{{- end }}
{{ with .link }}
[{{ .label }}]({{ .href }})
{{ end }}
{{- with .links }}
{{ range . }}{{ if not .png }}{{/* A PNG drawn in the browser has no file to link to. */}}
- [{{ .label }}]({{ .href }})
{{- end }}{{ end }}
{{ end }}
