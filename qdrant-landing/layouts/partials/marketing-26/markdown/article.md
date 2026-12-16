{{- /* article as Markdown: the post as the blog's own Markdown output gives it (partials/markdown-page/blog-single.md):
       the title, the byline, then the post's text with its shortcodes in their Markdown form. */ -}}
{{- $page := .page -}}
{{- if .blocks -}}
# {{ .title | default $page.Title }}
{{ with .back }}
[{{ .label }}]({{ .href }})
{{ end }}{{ with .authors }}
By {{ . }}{{ with $.date }}, {{ . }}{{ end }}
{{ else }}{{ with .date }}
{{ . }}
{{ end }}{{ end }}
{{ partial "marketing-26/markdown/_prose.md" .blocks }}
{{- else -}}
{{- $post := $page -}}
{{- with $page.Params.source }}{{ with site.GetPage . }}{{ $post = . }}{{ end }}{{ end -}}
{{- $content := $page.RenderShortcodes -}}
{{- $byline := printf "By %s, %s" $page.Params.author ($page.Date.Format "January 2, 2006") -}}
{{- if strings.HasPrefix (strings.TrimSpace $content) "# " -}}
  {{- $content = replaceRE `^\s*(# [^\n]*)\n` (printf "${1}\n\n%s\n" $byline) $content 1 -}}
{{- else -}}
  {{- $content = printf "# %s\n\n%s\n\n%s" $page.Title $byline (strings.TrimLeft "\n" $content) -}}
{{- end -}}
{{ $content }}{{ with partial "common/blog-author-profile.html" $post }}
## About the Author

{{ .name }}{{ with .role }} | {{ . }}{{ end }}

{{ .bio }}

{{ with .linkedin }}[LinkedIn]({{ . }}){{ end }}{{ if and .linkedin .x }} | {{ end }}{{ with .x }}[X]({{ . }}){{ end }}
{{ end -}}
{{- end }}
