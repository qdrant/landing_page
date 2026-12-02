{{- /* install-command as Markdown: each command in a shell block after its comment, what runs once it's up, and the
       links. */ -}}
{{ partial "marketing-26/markdown/_header.md" .header }}
{{ range .lines }}
{{ with .comment }}{{ . }}
{{ end }}
```shell
{{ .command }}
```
{{ end }}
{{- with .output }}
{{ with .title }}{{ . }}
{{ end }}
{{ range .items }}
- {{ .label }}: `{{ .value }}`
{{- end }}
{{ end }}
{{ range .links }}
- [{{ .label }}]({{ .href }})
{{- end }}
