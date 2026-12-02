{{- /* pricing-tiers as Markdown: each group (with several) as a heading, each tier as a heading with its price line,
       description, what it includes, and its action; then the calculator line. */ -}}
{{ with .header -}}
## {{ .title }}
{{ with .description }}
{{ . }}
{{ end }}
{{- with .action }}
- [{{ .label }}]({{ .href }})
{{- end }}
{{- with .secondaryAction }}
- [{{ .label }}]({{ .href }})
{{- end }}
{{ end }}
{{- $many := gt (len .groups) 1 -}}
{{ range .groups }}
{{ if $many }}### {{ .label }}
{{ end }}
{{- range .tiers }}
{{ if $many }}####{{ else }}###{{ end }} {{ .name }}
{{ with .price }}
**{{ . }}**
{{ end }}
{{- with .description }}
{{ . }}
{{ end }}
{{ range .features }}
- {{ . }}
{{- end }}
{{ range .featureGroups }}
{{ .label }}
{{ range .items }}
- {{ . }}
{{- end }}
{{ end }}
{{- with .note }}
{{ . }}
{{ end }}
[{{ .cta.label }}]({{ .cta.href }})
{{ end }}
{{- end }}
{{- with .calculator }}
{{ .text }}{{ with .prefix }} {{ . }}{{ end }} [{{ .link.label }}]({{ .link.href }})
{{- end }}
