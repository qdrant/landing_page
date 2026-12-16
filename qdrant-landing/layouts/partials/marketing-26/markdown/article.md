{{- /* article as Markdown: the post as the blog's own Markdown output gives it (partials/markdown-page/blog-single.md):
       the title, the byline, then the post's text with its shortcodes in their Markdown form. A security advisory
       (`from: advisory`, or `status`, `facts`, and `history`) gives its status and facts under the title in place of
       the byline, and its update history before the text, as the HTML does. */ -}}
{{- $page := .page -}}
{{- $status := .status | default .tag -}}
{{- $facts := .facts -}}
{{- $history := .history -}}
{{- if eq .from "advisory" -}}
  {{- $p := $page.Params -}}
  {{- $status = dict "label" $p.status -}}
  {{- $facts = slice
      (dict "label" "Detected" "value" (time.Format "January 2, 2006" $p.detected))
      (dict "label" "Last updated" "value" (time.Format "January 2, 2006" $p.updated)) -}}
  {{- with $p.updates }}
    {{- $items := slice }}
    {{- range . }}{{ $items = $items | append (dict "date" (time.Format "January 2, 2006" .date) "text" .text) }}{{ end }}
    {{- $history = dict "title" "Update History" "items" $items -}}
  {{- end -}}
{{- end -}}
{{- $head := "" -}}
{{- with $status }}{{ $head = printf "Status: %s\n\n" .label }}{{ end -}}
{{- with $facts }}{{ range . }}{{ $head = printf "%s%s: %s  \n" $head .label .value }}{{ end }}{{ $head = printf "%s\n" $head }}{{ end -}}
{{- with $history }}{{ $head = printf "%s**%s**\n\n" $head .title }}{{ range .items }}{{ $head = printf "%s- **%s:** %s\n" $head .date .text }}{{ end }}{{ $head = printf "%s\n" $head }}{{ end -}}
{{- if .blocks -}}
# {{ .title | default $page.Title }}
{{ with .back }}
[{{ .label }}]({{ .href }})
{{ end }}{{ with $head }}
{{ . }}{{ end }}{{ with .authors }}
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
{{- if $facts }}{{ $byline = strings.TrimSpace $head }}{{ else if $head }}{{ $byline = printf "%s\n\n%s" (strings.TrimSpace $head) $byline }}{{ end -}}
{{- with .back }}{{ $byline = printf "[%s](%s)\n\n%s" .label .href $byline }}{{ end -}}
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
