{{- /* legal as Markdown: the title as the page's H1, the line under it, then the text: the kit's blocks as Markdown
       (headings one level down, so the numbered sections are ##), or the page's own content as written. */ -}}
# {{ .title | default .page.Title }}
{{ with .updated }}
{{ . }}
{{ end }}
{{- if .blocks }}
{{ range .blocks }}
{{- if eq .type "h2" }}
## {{ .text }}
{{ else if eq .type "h3" }}
### {{ .text }}
{{ else if eq .type "p" }}
{{ if .lines }}{{ replace .text "\n" "\\\n" }}{{ else }}{{ replace .text "\n" " " }}{{ end }}
{{ else if eq .type "list" }}
{{ $ordered := eq .ordered true }}
{{- range $i, $item := .items }}
{{ if $ordered }}{{ add $i 1 }}.{{ else }}-{{ end }} {{ $item }}
{{- end }}
{{ end }}
{{- end }}
{{- else }}
{{ .page.RenderShortcodes }}
{{- end }}
