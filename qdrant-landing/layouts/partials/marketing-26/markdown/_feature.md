{{- /* One feature as Markdown: its title, tag, text, points, and link. */ -}}
### {{ .title }}
{{ with .tag }}
_{{ . }}_
{{ end }}
{{- with .text }}
{{ . }}
{{ end }}
{{- range .points }}
- {{ with .label }}**{{ . }}:** {{ end }}{{ .text }}
{{- end }}
{{ with .link }}
[{{ .label }}]({{ .href }})
{{ end }}
