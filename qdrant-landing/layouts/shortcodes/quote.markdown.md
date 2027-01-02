> {{ replace (strings.TrimSpace (.Get "text")) "\n" "\n> " }}
{{ with .Get "name" -}}
>
> {{ with $.Get "name_url" }}[{{ $.Get "name" }}]({{ . }}){{ else }}{{ . }}{{ end }}{{ with $.Get "role" }}, {{ . }}{{ end }}{{ with $.Get "company" }}, {{ . }}{{ end }}
{{ end -}}
