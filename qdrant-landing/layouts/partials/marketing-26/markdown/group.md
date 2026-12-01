{{- /* group as Markdown: its sections, each through its own Markdown partial (sections without one are skipped). */ -}}
{{- $out := "" -}}
{{- range .sections -}}
  {{- $path := printf "marketing-26/markdown/%s.md" .section -}}
  {{- if templates.Exists (printf "partials/%s" $path) -}}
    {{- $out = printf "%s%s\n\n" $out (strings.TrimSpace (partial $path (merge . (dict "page" $.page)))) -}}
  {{- end -}}
{{- end -}}
{{ $out }}
