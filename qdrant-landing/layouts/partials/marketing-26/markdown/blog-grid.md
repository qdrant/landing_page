{{- /* blog-grid as Markdown: the posts the section shows, each with its link, author, date, and line, selected as
       sections/blog-grid.html selects them. A paginated grid lists this page's posts and links the next one. */ -}}
{{- $section := site.GetPage .source -}}
{{- $all := $section.Pages.ByPublishDate.Reverse -}}
{{- $featured := where $all "Params.featured" true -}}
{{- $rest := (after 4 $featured | append (where $all "Params.featured" false)).ByPublishDate.Reverse -}}
{{- $posts := slice -}}
{{- $pager := false -}}
{{- if eq (.layout | default "featured") "featured" }}
  {{- $posts = first 4 $featured -}}
{{- else if .paginate }}
  {{- $pager = .page.Paginate $rest (int .paginate) -}}
  {{- $posts = $pager.Pages -}}
{{- else }}
  {{- $posts = first (int (.limit | default 9)) $rest -}}
{{- end -}}
{{ with .header }}{{ partial "marketing-26/markdown/_header.md" . }}{{ end }}
{{ range $posts }}
- [{{ .Title }}]({{ .RelPermalink }}){{ with .Params.author }}, {{ . }}{{ end }}, {{ .Date.Format "January 02, 2006" }}{{ with .Description }}: {{ . }}{{ end }}
{{- end }}
{{ with $pager }}
Page {{ .PageNumber }} of {{ .TotalPages }}.{{ with .Prev }} [Previous page]({{ .URL | absURL }}){{ end }}{{ with .Next }} [Next page]({{ .URL | absURL }}){{ end }}
{{ end }}
