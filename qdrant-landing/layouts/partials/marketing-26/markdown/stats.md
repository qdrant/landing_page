{{- /* stats as Markdown: a figure with its label (cells), or a customer's result with the line it comes from
       (cards). A card's figure is optional. */ -}}
{{ with .header }}{{ partial "marketing-26/markdown/_header.md" . }}{{ end }}
{{ range .items }}
{{- $source := "" }}{{ with .href }}{{ $source = printf " ([source](%s))" . }}{{ end -}}
{{- if .company }}
- {{ .company }}{{ with .value }}, **{{ . }}**{{ end }}{{ with .text }}: {{ . }}{{ end }}{{ $source }}
{{- else }}
- {{ delimit (slice (cond (isset . "value") (printf "**%s**" .value) "") (.label | default "")) " " | strings.TrimSpace }}{{ $source }}
{{- end }}
{{ end }}
