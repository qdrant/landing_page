{{- /* feature-rows as Markdown. */ -}}
{{ with .header }}{{ partial "marketing-26/markdown/_header.md" . }}{{ end }}
{{ range .rows }}
{{ partial "marketing-26/markdown/_feature.md" . }}
{{ end }}
