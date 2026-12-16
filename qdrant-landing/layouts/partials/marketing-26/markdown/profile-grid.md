{{- /* profile-grid as Markdown: each profile as a heading with its role, badge, bio (and its Markdown-only `about`),
       place, and LinkedIn link. */ -}}
{{ partial "marketing-26/markdown/_header.md" .header }}
{{ $badge := .badge | default "Distinguished" }}
{{ range .profiles }}
### {{ .name }}

{{ .role }}{{ if .distinguished }} ({{ $badge }}){{ end }}
{{ with .bio }}
{{ . }}
{{ end }}
{{- with .about }}
{{ . }}
{{ end }}
{{- if or .location .linkedin }}
{{ with .location }}{{ . }}{{ end }}{{ if and .location .linkedin }} · {{ end }}{{ with .linkedin }}[LinkedIn]({{ . }}){{ end }}
{{ end }}
{{- end }}
