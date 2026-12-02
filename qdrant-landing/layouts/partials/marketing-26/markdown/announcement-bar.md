{{- /* announcement-bar as Markdown: the news on one line, its tag first, and its link. */ -}}
{{ with .tag }}**{{ . }}** {{ end }}{{ .text }}{{ with .link }} [{{ .label }}]({{ .href }}){{ end }}
