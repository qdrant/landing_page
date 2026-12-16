{{- /* roadmap as Markdown: each stage as a heading with its line, and each plan, every product's, as a heading with its
       product and area, its line, and its link, unfiltered. */ -}}
{{- $h := "##" -}}
{{- $byId := dict }}
{{- range .products }}{{ $byId = merge $byId (dict .id .) }}{{ end }}
{{ range .stages }}
{{ $h }} {{ .title }}
{{ with .description }}
{{ . }}
{{ end }}
{{- range .items }}
{{ $h }}# {{ .title }}

{{ (index $byId .product).label }}{{ with .area }}, {{ . }}{{ end }}

{{ .description }}
{{ with .link }}
[{{ .label }}]({{ .href }})
{{ end }}
{{- end }}
{{ end }}
