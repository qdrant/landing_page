> Explore Qdrant's agent skills catalog at https://skills.qdrant.tech/
> Search the documentation at https://search.qdrant.tech/md/documentation?q=your+query+here
> Use this file for an index of the main pages: https://qdrant.tech/llms.txt

{{ $content := "" -}}
{{- /* Each of the page's sections (partials/marketing-26/lib/page-sections.html) renders through partials/marketing-26/markdown/<section>.md.
       Sections without a Markdown partial (navigation, like the anchor nav) are skipped. */ -}}
{{- $page := . -}}
{{- range partial "marketing-26/lib/page-sections.html" . -}}
  {{- $path := printf "marketing-26/markdown/%s.md" .section -}}
  {{- if templates.Exists (printf "partials/%s" $path) -}}
    {{- $content = printf "%s%s\n\n" $content (strings.TrimSpace (partial $path (merge . (dict "page" $page)))) -}}
  {{- end -}}
{{- end -}}
{{- if not (strings.Contains $content "\n# ") }}{{ if not (hasPrefix $content "# ") }}{{ $content = printf "# %s\n\n%s" .Title $content }}{{ end }}{{ end -}}
{{- /* Rewrite internal absolute links: ](/path/to/page/) → ](https://qdrant.tech/path/to/page/index.md) */}}
{{- $content = replaceRE `\]\((/[^):]*/)([\)#?])` `](https://qdrant.tech${1}index.md${2}` $content -}}
{{- /* The section partials leave blank lines where optional parts are empty: keep at most one. */}}
{{- $content = replaceRE `\n[ \t]*(\n[ \t]*){2,}` "\n\n" $content -}}
{{ strings.TrimSpace $content }}
