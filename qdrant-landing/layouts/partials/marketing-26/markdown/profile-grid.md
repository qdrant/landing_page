{{- /* profile-grid as Markdown: each profile as a heading with its role, badge, and bio. */ -}}
{{ partial "marketing-26/markdown/_header.md" .header }}
{{ $badge := .badge | default "Distinguished" }}
{{ range .profiles }}
### {{ .name }}

{{ .role }}{{ if .distinguished }} ({{ $badge }}){{ end }}

{{ .bio }}
{{ end }}
