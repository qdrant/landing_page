{{- /* steps as Markdown: a numbered list, each step's label or title in bold, then its text. */ -}}
{{ partial "marketing-26/markdown/_header.md" .header }}
{{ range $i, $s := .steps }}
{{ add $i 1 }}. {{ with $s.title }}**{{ . }}:** {{ else }}{{ with $s.label }}**{{ . }}:** {{ end }}{{ end }}{{ $s.text }}
{{- end }}
