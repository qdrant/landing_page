{{- $content := "# Tutorials & Examples\n\nFind an implementation by category and stack. Open the example for its prerequisites and procedure, or use its available code.\n" -}}
{{- $categories := slice -}}
{{- range partialCached "documentation/learn/tutorial-sections.html" "tutorial-sections" -}}
  {{- $categories = $categories | append (printf "[%s](%sindex.md)" (.Params.nav_title | default .Title) .Permalink) -}}
{{- end -}}
{{- with $categories -}}
  {{- $content = printf "%s\nCategories: %s. For Qdrant Cloud tasks, see [Cloud Tutorials & Examples](%sindex.md). To move data from another vector database, see the [Migration Tool](%sindex.md).\n" $content (delimit . ", " ", and ") (absURL "/documentation/tutorials-and-examples/") (absURL "/documentation/migrate-to-qdrant/") -}}
{{- end -}}
{{- range partialCached "documentation/examples/pages.html" . -}}
  {{- $page := . -}}
  {{- $category := partial "documentation/learn/tutorial-category.html" $page -}}
  {{- $categoryLine := "" -}}
  {{- with $category -}}{{- $categoryLine = printf "Category: %s. " (.Params.nav_title | default .Title) -}}{{- end -}}
  {{- $content = printf "%s\n## %s\n\n%s\n\n%sStack: %s.\n\n[Open Example](%sindex.md)" $content $page.Title ($page.Params.short_description | default $page.Description) $categoryLine (delimit .Params.stack ", ") $page.Permalink -}}
  {{- range .Params.example_resources -}}
    {{- $content = printf "%s | [%s](%s)" $content .label .url -}}
  {{- end -}}
  {{- $content = printf "%s\n" $content -}}
{{- end -}}
{{- $content = printf "%s\nChoose an example that matches your data, stack, and operating requirements.\n" $content -}}
> Explore Qdrant's agent skills catalog at https://skills.qdrant.tech/
> Search the documentation at https://search.qdrant.tech/md/documentation?q=your+query+here
> Use this file for an index of the main pages: https://qdrant.tech/llms.txt

{{ $content -}}
