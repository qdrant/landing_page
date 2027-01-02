{{- /* Omit the label when the entire panel is web-only. */ -}}
{{- if strings.TrimSpace .Inner -}}
**{{ .Get "label" }}:**

{{ trim .Inner "\n" }}
{{ end -}}
