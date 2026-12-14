{{- /* steps as Markdown: a numbered list, each step's label or title in bold, then its text. */ -}}
{{ partial "marketing-26/markdown/_header.md" .header }}
{{ range $i, $s := .steps }}
{{ add $i 1 }}. {{ with $s.title | default $s.label }}{{ partial "marketing-26/markdown/_label.md" . }}{{ end }}{{ $s.text }}{{ with $s.link }} [{{ .label }}]({{ .href }}){{ end }}
{{- end }}
