{{- /* changelog as Markdown: every product's entries by month, each with its product, kind, and date, unfiltered (the
       feed, the section's one layout since the kit's 2.0). */ -}}
{{- $byId := dict }}
{{- range .products }}{{ $byId = merge $byId (dict .id .) }}{{ end }}
{{- $months := slice }}
{{- range .entries }}{{ $m := (time.AsTime .date).Format "January 2006" }}{{ if not (in $months $m) }}{{ $months = $months | append $m }}{{ end }}{{ end }}
{{ range $month := $months }}
## {{ $month }}
{{ range $.entries }}{{ if eq ((time.AsTime .date).Format "January 2006") $month }}
### {{ .title }} ({{ (index $byId .product).label }})

{{ with .kind }}{{ . }}, {{ end }}{{ (time.AsTime .date).Format "January 2, 2006" }}
{{ range .highlights }}
- {{ . }}
{{- end }}
{{ with .text }}
{{ . }}
{{ end }}
{{- range .links }}
- [{{ .label }}]({{ .href }})
{{- end }}
{{ end }}{{ end }}
{{- end }}
