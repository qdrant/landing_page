{{- /* architecture-diagram as Markdown: the heading, each plane with its parts, the connections by number, and the
       legend. */ -}}
{{ partial "marketing-26/markdown/_header.md" .header }}
{{ $rows := .rows -}}
{{ with .control -}}
### {{ with .label }}{{ . }}: {{ end }}{{ .title }}
{{ end }}
{{ range $rows }}{{ with .control }}
- {{ .name }}{{ with .detail }} ({{ . }}){{ end }}
{{- end }}{{ end }}

{{ with .data -}}
### {{ with .label }}{{ . }}: {{ end }}{{ .title }}{{ with $.dataNote }} ({{ . }}){{ end }}
{{ end }}
{{ range $rows }}{{ range .data }}
- {{ .name }}{{ with .detail }} ({{ . }}){{ end }}
{{- end }}{{ end }}
{{ with .footnote }}
{{ . }}
{{ end }}
{{ range $rows }}{{ $row := . }}{{ range .links }}
- {{ .note }}: {{ if eq .to "control" }}{{ (index $row.data 0).name }} to {{ $row.control.name }}{{ else }}{{ $row.control.name }} to {{ (index $row.data 0).name }}{{ end }}
{{- end }}{{ end }}
{{ range .legend }}
- **{{ .note }}** {{ .text }}
{{- end }}
