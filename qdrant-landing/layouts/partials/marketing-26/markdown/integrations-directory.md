{{- /* integrations-directory as Markdown: every integration as a link with its line, grouped under its category (the
       web page's All view). */ -}}
{{ with .header }}{{ partial "marketing-26/markdown/_header.md" . }}{{ end }}
{{- $items := .items }}
{{- range $c := .categories }}
{{- with where $items "category" $c }}
### {{ $c }}
{{ range . }}
- [{{ .name }}]({{ .href }}){{ with .text }}: {{ . }}{{ end }}
{{- end }}
{{ end }}
{{- end }}
