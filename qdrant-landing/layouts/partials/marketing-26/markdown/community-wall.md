{{- /* community-wall as Markdown: the heading, then each post as a quote with its member's name and handle. */ -}}
{{ partial "marketing-26/markdown/_header.md" .header }}
{{ range .quotes }}
> {{ .quote }}
>
> {{ .name }}, {{ .handle }}
{{ end }}
