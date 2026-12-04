# {{ .Page.Title }}

{{ range site.Data.learn.glossary }}
## {{ .name }}

{{ .description }}

{{ range .terms }}
### {{ .name }}

{{ replace .definition "](#" "](https://qdrant.tech/learn/glossary/#" }}

{{ with .image }}![{{ .alt }}]({{ .src }})

{{ .caption }}

{{ end }}{{ with .docs }}[{{ .label }}]({{ .url }})

{{ end }}{{ end }}{{ end }}
