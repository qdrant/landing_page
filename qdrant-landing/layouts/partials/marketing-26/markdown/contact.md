{{- /* contact as Markdown: the page's H1 and the line with the response time, the other ways to reach the team with
       their links, and what the form asks for (it is filled in on the web page; required fields marked). */ -}}
# {{ .title }}
{{ with .description }}
{{ . }}
{{ end }}
{{- range .options }}
## {{ .title }}

{{ with .text }}{{ . }} {{ end }}[{{ .link.label }}]({{ .link.href }})
{{ end }}
{{- with .form }}
{{ with .title }}## {{ . }}{{ end }}

The form on this page asks for:
{{ range .fields }}
{{- if ne .type "select" }}
- {{ .label }}{{ if .required }} (required){{ end }}
{{- else }}
- {{ .label }}{{ if .required }} (required){{ end }}{{ if le (len .options) 12 }} (options: {{ delimit .options ", " }}){{ end }}
{{- end }}
{{- end }}
{{ with .note }}
{{ . }}
{{ end }}
{{- end }}
