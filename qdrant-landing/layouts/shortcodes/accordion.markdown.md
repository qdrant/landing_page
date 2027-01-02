{{- /* The YAML bodies are already Markdown. Rendering them with markdownify
       would turn fenced code into syntax-highlighted HTML. */ -}}
{{ range .Inner | transform.Unmarshal }}
### {{ .title }}

{{ trim .content "\n" }}
{{ end -}}
