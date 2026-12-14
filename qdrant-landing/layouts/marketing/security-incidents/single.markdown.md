{{- /* Status and dates live in front matter, so print them before the body. */ -}}
{{- $out := printf "# %s\n\n- Status: %s\n- Detected: %s\n- Last updated: %s\n\n## Update History\n\n" .Title .Params.status (time.Format "January 2, 2006" .Params.detected) (time.Format "January 2, 2006" .Params.updated) -}}
{{- range .Params.updates }}{{ $out = printf "%s- %s: %s\n" $out (time.Format "January 2, 2006" .date) .text }}{{ end -}}
{{- $out = printf "%s\n%s" $out .RenderShortcodes -}}
{{- $out = replaceRE `\]\((/[^):]*/)([\)#?])` `](https://qdrant.tech${1}index.md${2}` $out -}}
{{- partial "markdown-alias.html" (dict "page" . "content" $out) -}}
{{- $out -}}
