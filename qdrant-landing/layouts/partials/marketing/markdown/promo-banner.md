{{- /* promo-banner as Markdown: what it is, the title, the line, and the action. */ -}}
{{ with .promo -}}
**{{ .kicker }}:** {{ .title }}
{{ with .text }}
{{ . }}
{{ end }}
[{{ .action.label }}]({{ .action.href }})
{{- end }}
