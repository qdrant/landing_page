{{- /* The index body, then one line per advisory. */ -}}
{{- $out := printf "# %s\n\n%s\n## All Advisories\n\n" .Title .RenderShortcodes -}}
{{- range sort .RegularPages "Params.updated" "desc" }}{{ $out = printf "%s- [%s](https://qdrant.tech%sindex.md): %s. Detected %s, last updated %s.\n" $out .Title .RelPermalink .Params.status (time.Format "January 2, 2006" .Params.detected) (time.Format "January 2, 2006" .Params.updated) }}{{ end -}}
{{- $out = replaceRE `\]\((/[^):]*/)([\)#?])` `](https://qdrant.tech${1}index.md${2}` $out -}}
{{- partial "markdown-alias.html" (dict "page" . "content" $out) -}}
{{- $out -}}
