{{- /* changelog as Markdown: each release as a heading with its date, its title, its changes grouped by kind, and
       its links (timeline); one line per release with its first link (compact); or every product's entries by month,
       each with its product, kind, and date, unfiltered (feed). */ -}}
{{ with .header }}{{ partial "marketing-26/markdown/_header.md" . }}{{ end }}
{{ if eq .layout "feed" }}
{{- $h := cond (isset . "header") "###" "##" -}}
{{- $byId := dict }}
{{- range .products }}{{ $byId = merge $byId (dict .id .) }}{{ end }}
{{- $months := slice }}
{{- range .entries }}{{ $m := (time.AsTime .date).Format "January 2006" }}{{ if not (in $months $m) }}{{ $months = $months | append $m }}{{ end }}{{ end }}
{{ range $month := $months }}
{{ $h }} {{ $month }}
{{ range $.entries }}{{ if eq ((time.AsTime .date).Format "January 2006") $month }}
{{ $h }}# {{ .title }} ({{ (index $byId .product).label }})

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
{{ else if eq .layout "compact" }}
{{ range .items }}
- **{{ .version }}** ({{ (time.AsTime .date).Format "Jan 2, 2006" }}): {{ with .title }}{{ . }}{{ else }}{{ with index .changes 0 }}{{ .text }}{{ end }}{{ end }}{{ with index .links 0 }} [{{ .label }}]({{ .href }}){{ end }}
{{- end }}
{{ else }}
{{ range $r := .items }}
### {{ $r.version }}, {{ (time.AsTime $r.date).Format "Jan 2, 2006" }}
{{ with $r.title }}
{{ . }}
{{ end }}
{{- $kinds := slice }}
{{- range $r.changes }}{{ if not (in $kinds .kind) }}{{ $kinds = $kinds | append .kind }}{{ end }}{{ end }}
{{- range $kind := $kinds }}
{{ $kind }}:

{{ range where $r.changes "kind" $kind }}
- {{ .text }}
{{- end }}
{{ end }}
{{ range $r.links }}
- [{{ .label }}]({{ .href }})
{{- end }}
{{ end }}
{{ end }}
