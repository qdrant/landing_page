{{- /* benchmark-chart as Markdown: for each dataset, its facts when given and one table per stop, an engine per row
       and a metric per column, so every figure the chart can show is there; then the reading under the chart. */ -}}
{{ with .header }}{{ partial "marketing-26/markdown/_header.md" . }}{{ end }}
{{- $data := .data }}
{{- $stopLabels := .stopLabels | default dict }}
{{- $engines := slice }}
{{- range $id, $_ := $data.engines }}{{ $engines = $engines | append $id }}{{ end }}
{{- $h := cond (isset . "header") "###" "##" }}
{{ range $d := $data.datasets }}
{{ $h }} {{ $d.id }}
{{ $facts := slice }}
{{- range $fact := slice "vectors" "dimensions" "distance" }}{{ with index $d $fact }}{{ $facts = $facts | append (printf "%v %s" . $fact) }}{{ end }}{{ end }}
{{- with $facts }}
{{ delimit . ", " }}.
{{ end }}
{{- range $p := $data.precisions }}
{{- $results := index (index $data.results $d.id | default dict) $p | default dict }}
{{ with index $stopLabels $p }}{{ . }}{{ else }}Precision {{ $p }} or higher{{ end }}:

| Engine |{{ range $m := $data.metrics }} {{ $m.label }}{{ if and $m.unit (ne $m.unit $m.label) }} ({{ $m.unit }}){{ end }} |{{ end }}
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
- {{ .label }}: {{ cond .lowerIsBetter "Lower is better" "Higher is better" }}{{ with .threads }} · {{ . }} {{ cond (eq (int .) 1) "search thread" "search threads" }}{{ end }}
{{- end }}
{{ with $data.updated }}
{{ . }}
{{ end }}
{{- range slice .methodology .rawData }}{{ with . }}
- [{{ .label }}]({{ .href }})
{{- end }}{{ end }}
{{ with .notes }}{{ partial "marketing-26/markdown/_prose.md" . }}{{ end }}
