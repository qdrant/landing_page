{{- /* benchmark-chart as Markdown: for each dataset, its facts and one table per precision stop, an engine per row and a
       metric per column, so every figure the chart can show is there. */ -}}
{{ partial "marketing-26/markdown/_header.md" .header }}
{{- $data := .data }}
{{- $engines := slice }}
{{- range $id, $_ := $data.engines }}{{ $engines = $engines | append $id }}{{ end }}
{{ range $d := $data.datasets }}
### {{ $d.id }}

{{ $d.vectors }} vectors, {{ $d.dimensions }} dimensions, {{ $d.distance }} distance.
{{ range $p := $data.precisions }}
{{- $results := index (index $data.results $d.id | default dict) $p | default dict }}
Precision {{ $p }} or higher:

| Engine |{{ range $data.metrics }} {{ .label }} ({{ .unit }}) |{{ end }}
|---|{{ range $data.metrics }}---:|{{ end }}
{{- range $e := $engines }}
{{- $has := false }}
{{- range $m := $data.metrics }}{{ if isset (index $results $m.id | default dict) $e }}{{ $has = true }}{{ end }}{{ end }}
{{- if $has }}
| {{ index $data.engines $e }} |{{ range $m := $data.metrics }} {{ with index (index $results $m.id | default dict) $e }}{{ . }}{{ else }}-{{ end }} |{{ end }}
{{- end }}
{{- end }}
{{ end }}
{{ end }}
{{- range $data.metrics }}
- {{ .label }}: {{ cond .lowerIsBetter "Lower is better" "Higher is better" }} · {{ .threads }} {{ cond (eq (int .threads) 1) "search thread" "search threads" }}
{{- end }}

{{ $data.updated }}
{{ range slice .methodology .rawData }}{{ with . }}
- [{{ .label }}]({{ .href }})
{{- end }}{{ end }}
