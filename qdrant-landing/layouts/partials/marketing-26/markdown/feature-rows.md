{{- /* feature-rows as Markdown. Without a header, each row's title is a section heading (## as the HTML's h2). */ -}}
{{ with .header }}{{ partial "marketing-26/markdown/_header.md" . }}{{ end }}
{{ range .rows }}
{{- $feature := partial "marketing-26/markdown/_feature.md" . }}
{{- if not $.header }}{{ $feature = replaceRE `^(\s*)### ` "${1}## " $feature 1 }}{{ end }}
{{ $feature }}
{{ end }}
