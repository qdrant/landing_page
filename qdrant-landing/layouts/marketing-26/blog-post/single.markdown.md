{{- /* Markdown output of a blog post on the marketing-26 design: the old blog's, unchanged (partials/markdown-page/blog-single.md),
       since agents read the post, not its page. Rendered once, then published at index.md and its /path.md alias. */ -}}
{{- $out := partial "markdown-page/blog-single.md" . -}}
{{- partial "markdown-alias.html" (dict "page" . "content" $out) -}}
{{- $out -}}
