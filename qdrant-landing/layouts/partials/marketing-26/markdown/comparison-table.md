{{- /* comparison-table as Markdown: a table, checks as "Yes" and dashes as "No". */ -}}
{{ partial "marketing-26/markdown/_header.md" .header }}
{{ $cols := .columns -}}
| {{ .rowHeader | default "" }} |{{ range $cols }} {{ .label }} |{{ end }}
|---|{{ range $cols }}---|{{ end }}
{{ range .groups -}}
{{ with .title }}| **{{ . }}** |{{ range $cols }} |{{ end }}
{{ end -}}
{{ range .rows -}}
{{ $values := .values -}}
| {{ .label }} |{{ range $i, $c := $cols }}{{ $v := index $values $i }} {{ if eq $v true }}Yes{{ else if or (eq $v false) (eq $v nil) }}No{{ else if reflect.IsMap $v }}{{ $v.text }} [{{ $v.link.label }}]({{ $v.link.href }}){{ else }}{{ $v }}{{ end }} |{{ end }}
{{ end -}}
{{ end }}
