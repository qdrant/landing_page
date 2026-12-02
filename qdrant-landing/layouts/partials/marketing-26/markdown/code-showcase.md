{{- /* code-showcase as Markdown: each language's code in a fenced block under its label, then the response. */ -}}
{{ partial "marketing-26/markdown/_header.md" .header }}
{{ range .tabs }}
{{- $lang := partial "marketing-26/lib/code-showcase-language.html" .file }}
{{- if eq $lang "text" }}{{ $lang = partial "marketing-26/lib/code-showcase-language.html" .label }}{{ end }}
{{- if eq $lang "text" }}{{ $lang = "" }}{{ end }}
**{{ .label }}**{{ with .file }} (`{{ . }}`){{ end }}

```{{ $lang }}
{{ strings.TrimSpace .code }}
```
{{ end }}
{{- with .result }}
**Response**

```json
{{ strings.TrimSpace .code }}
```
{{ with .label }}
{{ . }}
{{ end }}
{{- end }}
