{{- /* hero as Markdown: the page's H1, its text, its actions as links, and its code panel (media "code") as a fenced
       block. */ -}}
# {{ .title }}
{{ with .description }}
{{ . }}
{{ end }}
{{- with .primary }}
- [{{ .label }}]({{ .href }})
{{- end }}
{{- with .secondary }}
- [{{ .label }}]({{ .href }})
{{- end }}
{{ with .note }}
{{ .text }}{{ with .link }} [{{ .label }}]({{ .href }}){{ end }}{{ with .after }} {{ . }}{{ end }}
{{ end }}
{{- if and (eq .media "code") (not .visual) }}
{{- with .code }}
{{ with .title }}{{ . }}:
{{ end }}
```{{ .language | default (cond (strings.HasSuffix (.title | default "") ".py") "python" "") }}
{{ strings.TrimSpace .code }}
```
{{ end }}
{{- end }}
