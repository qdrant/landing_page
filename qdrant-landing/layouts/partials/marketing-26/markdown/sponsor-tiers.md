{{- /* sponsor-tiers as Markdown: the heading, then each tier with its sponsors' names. */ -}}
{{ with .header }}{{ partial "marketing-26/markdown/_header.md" . }}{{ end }}
{{ range .tiers }}
### {{ .name }}
{{ range .sponsors }}
- {{ if reflect.IsMap . }}{{ .name }}{{ else }}{{ . }}{{ end }}
{{- end }}
{{ end }}
