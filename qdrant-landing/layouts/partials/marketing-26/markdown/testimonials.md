{{- /* testimonials as Markdown: each quote with its person or company, then the result for "metric". */ -}}
{{ with .header }}{{ partial "marketing-26/markdown/_header.md" . }}{{ end }}
{{ range .quotes }}
{{- $who := slice -}}
{{- with .name }}{{ $who = $who | append . }}{{ end -}}
{{- with .role }}{{ $who = $who | append . }}{{ end -}}
{{- with .handle }}{{ $who = $who | append . }}{{ end -}}
{{- with .company }}{{ if not (in $who .) }}{{ $who = $who | append . }}{{ end }}{{ end }}
> {{ .quote }}
{{ with $who }}>
> {{ delimit . ", " }}
{{ end }}
{{ end }}
{{- with .metric }}
**{{ .value }}** {{ .label }}
{{ with .text }}
{{ . }}
{{ end }}
{{- with .link }}
[{{ .label }}]({{ .href }})
{{ end }}
{{- end }}
