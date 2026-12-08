{{- /* filterable-index as Markdown: every entry as a link with its facets, labeled by group (the filters are for the
       web page). */ -}}
{{- $groups := .groups }}
{{ range .items }}
{{- $item := . }}
{{- $facets := slice }}
{{- range $g := $groups }}{{ with index ($item.facets | default dict) $g.id }}{{ $facets = $facets | append (printf "%s: %s" $g.label (delimit . ", ")) }}{{ end }}{{ end }}
- **{{ .name }}**: [{{ .title }}]({{ .href }}){{ with .meta }} ({{ . }}){{ end }}{{ with $facets }}. {{ delimit . "; " }}{{ end }}
{{- end }}
