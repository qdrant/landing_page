{{- /* Prose blocks (lib/prose.html) as Markdown: h2 as ##, h3 as ###, paragraphs, lists, a note as a quote, a table as
       a table under its caption, a figure as its description and caption (the numbers are in the text's tables). */ -}}
{{ range . }}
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
{{ else if eq .type "note" }}
> {{ replace .text "\n" " " }}
{{- range .items }}
> - {{ . }}
{{- end }}
{{ else if eq .type "table" }}
{{ with .caption }}{{ . }}

{{ end -}}
| {{ delimit .head " | " }} |
|{{ range .head }} --- |{{ end }}
{{- range .rows }}
| {{ delimit . " | " }} |
{{- end }}
{{ else if eq .type "figure" }}
{{ $fig := . }}{{ with .alt }}{{ . }}{{ end }}{{ with .caption }}{{ if $fig.alt }} {{ end }}{{ . }}{{ end }}
{{ else if eq .type "quote" }}
> {{ replace .text "\n" " " }}{{ with .cite }}
>
> {{ . }}{{ end }}
{{ end }}
{{- end }}
