{{- /* contact as Markdown: the title (the page's H1, or an H2 where the form closes another page) and the line with the
       response time, the other ways to reach the team with their links, and what the form asks for (it is filled in
       on the web page; required fields marked). */ -}}
{{- $h1 := ne .titleAs "h2" -}}
{{ if $h1 }}#{{ else }}##{{ end }} {{ .title }}
{{ with .description }}
{{ . }}
{{ end }}
{{- range .options }}
{{ if $h1 }}##{{ else }}###{{ end }} {{ .title }}

{{ with .text }}{{ . }} {{ end }}[{{ .link.label }}]({{ .link.href }})
{{ end }}
{{- with .form }}
{{ with .title }}{{ if $h1 }}##{{ else }}###{{ end }} {{ . }}{{ end }}

The form on this page asks for:
{{ range .fields }}
{{- if in (slice "select" "radio" "choices") .type }}
- {{ .label }}{{ if .required }} (required){{ end }}{{ if le (len .options) 12 }} ({{ if eq .type "choices" }}any of{{ else }}options{{ end }}: {{ delimit .options ", " }}){{ end }}
{{- else }}
- {{ .label }}{{ if .required }} (required){{ end }}
{{- end }}
{{- end }}
{{ with .note }}
{{ . }}
{{ end }}
{{- end }}
