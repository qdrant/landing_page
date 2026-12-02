{{- /* about-story as Markdown: the title and the story's first line, the chapters' paragraphs (the photo slots are
       left out), the closing line, and the vision and mission as headings. */ -}}
{{ partial "marketing-26/markdown/_header.md" .header }}
{{ if ne .layout "mission" }}
{{ range .chapters }}
{{ range .text }}
{{ . }}
{{ end }}
{{ end }}
{{ end }}
{{- with .statement }}
{{ . }}
{{ end }}
{{- range slice .vision .mission }}
{{- with . }}
### {{ .title }}

{{ .text }}
{{ end }}
{{- end }}
