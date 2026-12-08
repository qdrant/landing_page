{{- /* sdk-grid as Markdown: each library as a heading, its install line in a shell block (or its registry link),
       then its links. */ -}}
{{ partial "marketing-26/markdown/_header.md" .header }}
{{ range .items }}
### {{ .name }}
{{ with .install }}
```shell
{{ . }}
```
{{ else }}{{ with .registry }}
[{{ .label }}]({{ .href }})
{{ end }}{{ end }}
{{ range (slice .repo .docs .release) }}{{ with . }}
- [{{ .label }}]({{ .href }})
{{- end }}{{ end }}
{{ end }}
