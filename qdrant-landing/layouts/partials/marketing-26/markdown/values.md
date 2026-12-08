{{- /* values as Markdown: the heading, then each item's title and text, numbered for "numbered". */ -}}
{{ partial "marketing-26/markdown/_header.md" .header }}
{{ $numbered := ne (.layout | default "numbered") "icons" -}}
{{ range $i, $item := .items }}
{{ if $numbered }}{{ add $i 1 }}. {{ else }}- {{ end }}{{ partial "marketing-26/markdown/_label.md" $item.title }}{{ $item.text }}
{{- end }}
