{{- /* newsletter as Markdown: the title and line; the field is filled in on the web page. */ -}}
## {{ .title }}
{{ with .description }}
{{ . }}
{{ end }}
