{{- /*
  island (Markdown output variant).

  The HTML variant (themes/.../layouts/shortcodes/island.html) emits the full
  interactive island: the loader picks up the `.island` figure, imports the
  module, and swaps the fallback for the live widget. None of that machinery
  works in the plain-text Markdown output (index.md, consumed by LLMs and the
  docs mirror) — it would just dump the `<figure class="island">…` shell with
  dead data-island-src/css asset URLs.

  Publish the generated code once, followed by the fallback and caption.
*/ -}}
{{- $fallback := trim (.Inner | default "") "\n " -}}
{{- $title := trim (.Get "title" | default "") " " -}}
{{ with or (.Get "baselineSnippet") (.Get "liveSnippet") }}
{{ readFile (printf "content/documentation/headless/snippets/%s" .) }}
{{ end -}}
{{ $fallback }}
{{- with $title }}

*{{ . }}*
{{ end -}}
