{{- /* feature-tabs as Markdown: every tab as a feature, in order (the tabs are only a way to show them). */ -}}
{{ with .header }}{{ partial "marketing-26/markdown/_header.md" . }}{{ end }}
{{ range .items }}
{{ partial "marketing-26/markdown/_feature.md" . }}
{{ end }}
