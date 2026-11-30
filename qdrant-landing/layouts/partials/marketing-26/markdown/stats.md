{{- /* stats as Markdown: a figure with its label (cells), or a customer's result with the line it comes from
       (cards). */ -}}
{{ with .header }}{{ partial "marketing-26/markdown/_header.md" . }}{{ end }}
{{ range .items }}
{{- $source := "" }}{{ with .href }}{{ $source = printf " ([source](%s))" . }}{{ end -}}
{{- if .company }}
- {{ .company }}, **{{ .value }}**{{ with .text }}: {{ . }}{{ end }}{{ $source }}
{{- else }}
- **{{ .value }}**{{ with .label }} {{ . }}{{ end }}{{ $source }}
{{- end }}
{{ end }}
