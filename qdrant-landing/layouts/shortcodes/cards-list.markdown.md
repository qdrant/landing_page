{{- /* Markdown output for cards-list: one bullet per card, title in bold, linked when the card is. */ -}}
{{ range .Inner | transform.Unmarshal }}
- {{ if .link }}[**{{ .title }}**]({{ .link }}){{ else }}**{{ .title }}**{{ end }}: {{ .content }}
{{- end }}
