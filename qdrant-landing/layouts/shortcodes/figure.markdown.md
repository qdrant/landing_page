{{- $caption := .Get "caption" | default "" -}}
{{- $alt := .Get "alt" -}}
{{- if and (not $alt) $caption -}}
  {{- $alt = $caption | .Page.RenderString | plainify | htmlUnescape -}}
{{- end -}}
![{{ $alt }}]({{ .Get "src" }})
{{- if and $caption (ne $caption $alt) }}

{{ replaceRE `<br\s*/?>` "\n" $caption }}
{{- end }}
