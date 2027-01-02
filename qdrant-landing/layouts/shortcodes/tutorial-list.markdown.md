{{- /* Markdown variant of tutorial-list.html. Links are absolute and
       index.md-suffixed, like every other link in this output. Pipes in
       cell text are escaped so a title like "Part 1 | Theory" stays one cell. */ -}}
| Tutorial | What You Build | Stack |
|---|---|---|
{{ range partial "documentation/learn/category-members.html" .Page -}}
| [{{ replace .Title "|" "\\|" }}]({{ .Permalink }}index.md) | {{ replace (.Params.short_description | default .Description) "|" "\\|" }} | {{ replace (delimit (.Params.stack | default slice) ", ") "|" "\\|" }} |
{{ end -}}
