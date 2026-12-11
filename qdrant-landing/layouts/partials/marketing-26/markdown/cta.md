{{- /* cta as Markdown. */ -}}
## {{ .title }}
{{ with .description }}
{{ . }}
{{ end }}
- [{{ .primary.label }}]({{ .primary.href }})
{{- with .secondary }}
- [{{ .label }}]({{ .href }})
{{- end }}
{{- with .command }}

```shell
{{ . }}
```
{{- end }}
