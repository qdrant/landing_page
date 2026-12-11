{{- /* event-agenda as Markdown: the heading and its action, the facts, then the tracks as a numbered list or each
       session with its company, speakers, time, and track. */ -}}
{{ partial "marketing-26/markdown/_header.md" (merge .header (dict "action" .action)) }}
{{ range .facts }}
- {{ .text }}
{{- end }}
{{ if eq (.layout | default "tracks") "schedule" }}
{{- range .sessions }}
### {{ .title }}

{{ with .time }}{{ . }}, {{ end }}{{ .company }}: {{ $lines := slice }}{{ $s := . }}{{ with .byline }}{{ $lines = slice . }}{{ else }}{{ range $s.speakers }}{{ if reflect.IsMap . }}{{ $lines = $lines | append .line }}{{ else }}{{ $lines = $lines | append . }}{{ end }}{{ end }}{{ end }}{{ delimit $lines "; " }}{{ with .track }} ({{ . }}){{ end }}
{{ end }}
{{- else }}
{{- range $i, $t := .tracks }}
{{ add $i 1 }}. {{ with $t.text }}{{ partial "marketing-26/markdown/_label.md" $t.title }}{{ . }}{{ else }}{{ $t.title }}{{ end }}
{{- end }}
{{ end }}
