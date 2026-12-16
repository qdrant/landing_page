{{- /* filterable-index as Markdown: every entry as a link with its facets, labeled by group (the filters are for the
       web page), and a benchmark's summary and facts under it. */ -}}
{{ with .header }}{{ partial "marketing-26/markdown/_header.md" . }}{{ end }}
{{- $groups := .groups }}
{{ range .items }}
{{- $item := . }}
{{- $facets := slice }}
{{- range $g := $groups }}{{ with index ($item.facets | default dict) $g.id }}{{ $facets = $facets | append (printf "%s: %s" $g.label (delimit . ", ")) }}{{ end }}{{ end }}
{{- if eq .name .title }}
- [{{ .title }}]({{ .href }}){{ with .meta }} ({{ . }}){{ end }}{{ with .text }}: {{ . }}{{ end }}{{ with $facets }} {{ delimit . "; " }}.{{ end }}{{ with .github }} [Code on GitHub]({{ . }}){{ end }}
{{- else }}
- **{{ .name }}**: [{{ .title }}]({{ .href }}){{ with .meta }} ({{ . }}){{ end }}{{ with .text }}: {{ . }}{{ end }}{{ with $facets }}. {{ delimit . "; " }}{{ end }}{{ with .github }} [Code on GitHub]({{ . }}){{ end }}
{{- end }}
{{- with .detail }}

  {{ .summary }}
{{ range .facts }}
  - {{ .label }}: {{ .value }}
{{- end }}{{ with .note }}
  - Note: {{ . }}{{ end }}
{{ end }}
{{- end }}
