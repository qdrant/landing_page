{{- /* signup-form as Markdown: the heading, the benefits, and what the form asks for (it is filled in on the web
       page; required fields marked). */ -}}
{{ partial "marketing-26/markdown/_header.md" .header }}
{{ with .benefitsTitle }}
### {{ . }}
{{ end }}
{{- with .benefitsDescription }}
{{ . }}
{{ end }}
{{- range $i, $b := .benefits }}
{{ add $i 1 }}. {{ partial "marketing-26/markdown/_label.md" $b.title }}{{ $b.text }}
{{- end }}
{{ with .aside }}
{{ . }}
{{ end }}
{{- with .form }}
The form on this page asks for:
{{ range .fields }}
- {{ .label }}{{ if .required }} (required){{ end }}{{ with .options }} (options: {{ delimit . ", " }}){{ end }}
{{- end }}
{{ end }}
