> Explore Qdrant's agent skills catalog at https://skills.qdrant.tech/
> Search the documentation at https://search.qdrant.tech/md/documentation?q=your+query+here
> Use this file for an index of the main pages: https://qdrant.tech/llms.txt

{{ $page := .page -}}
{{- /*
  Markdown for a marketing landing page, built from the front matter of its
  section files, so it follows the page copy without a second copy to maintain.

  Params: page, order (section file names in the order list.html renders them).
  Sections not in order still render, after the listed ones, so a new section
  reaches the Markdown before anyone updates order.
*/ -}}
{{- $sections := slice -}}
{{- range .order -}}
  {{- with $page.GetPage . -}}{{- $sections = $sections | append . -}}{{- end -}}
{{- end -}}
{{- range sort $page.Pages "File.Path" -}}
  {{- if not (in $sections .) -}}{{- $sections = $sections | append . -}}{{- end -}}
{{- end -}}

{{- $content := printf "# %s\n\n" $page.Title -}}
{{- with $page.Description -}}{{- $content = printf "%s%s\n\n" $content . -}}{{- end -}}
{{- range $sections -}}
  {{- $parts := slice -}}
  {{- with strings.TrimSpace (partial "markdown-page/front-matter.md" (dict "v" .Params "level" 2)) -}}
    {{- $parts = $parts | append . -}}
  {{- end -}}
  {{- with strings.TrimSpace .RenderShortcodes -}}{{- $parts = $parts | append . -}}{{- end -}}
  {{- $block := delimit $parts "\n\n" -}}
  {{- /* Skip blocks that reduce to a bare heading: image-only sections. */ -}}
  {{- if and $block (not (findRE `^#+ [^\n]*$` $block)) -}}
    {{- $content = printf "%s%s\n\n" $content $block -}}
  {{- end -}}
{{- end -}}
{{- /* Tighten bullet lists, then rewrite internal links as the docs output does. */ -}}
{{- $content = replaceRE `\n\n(- )` "\n$1" $content -}}
{{- $content = replaceRE `\]\((/[^):]*/)([\)#?])` `](https://qdrant.tech${1}index.md${2}` $content -}}
{{- $content = replaceRE `<(/[^>]*/)>` `<https://qdrant.tech${1}index.md>` $content -}}
{{ $content | safeHTML }}
