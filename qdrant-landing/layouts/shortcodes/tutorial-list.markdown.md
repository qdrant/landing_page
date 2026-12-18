{{- /* Markdown variant of tutorial-list.html. Links are absolute and
       index.md-suffixed, like every other link in this output. */ -}}
| Tutorial | What You Build | Stack |
|---|---|---|
{{ range partial "documentation/learn/category-members.html" .Page -}}
| [{{ .Title }}]({{ .Permalink }}index.md) | {{ .Params.short_description | default .Description }} | {{ delimit (.Params.stack | default slice) ", " }} |
{{ end -}}
