### {{ .Get "title" }}

{{ trim .Inner "\n" }}
{{ with .Get "link" }}
[{{ $.Get "button" | default "Get Started" }}]({{ . }})
{{ end -}}
