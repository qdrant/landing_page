{{- /* with-without as Markdown: the heading, then each list under its title, then the note and the action. */ -}}
{{ partial "marketing-26/markdown/_header.md" .header }}
{{ range $kind := slice "use" "avoid" }}
{{- $column := index $ $kind }}
### {{ $column.title }}
{{ with $column.description }}
{{ . }}
{{ end }}
{{- range $column.items }}
- {{ partial "marketing-26/markdown/_label.md" .title }}{{ .text }}
{{- end }}
{{ end }}
{{- with .note }}
{{ . }}
{{ end }}
{{- with .action }}
[{{ .label }}]({{ .href }})
{{ end }}
