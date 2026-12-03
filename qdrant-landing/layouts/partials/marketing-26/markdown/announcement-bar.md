{{- /* announcement-bar as Markdown: the news on one line and its link. The tag leads it only when the text doesn't
       name it, so the version shows once (as the kit's, 2026-12-01). */ -}}
{{ with .tag }}{{ if not (strings.Contains $.text .) }}**{{ . }}** {{ end }}{{ end }}{{ .text }}{{ with .link }} [{{ .label }}]({{ .href }}){{ end }}
