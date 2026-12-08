{{- /* events-list as Markdown: each group under its title, each event with its date, type, place, time, link, and
       line. An event without a page (href "#") has no link. */ -}}
{{ with .header }}{{ partial "marketing-26/markdown/_header.md" . }}{{ end }}
{{- $events := partial "marketing-26/lib/events-list-events.html" . }}
{{- range $g := slice (dict "title" .upcomingTitle "events" $events.upcoming) (dict "title" .pastTitle "events" $events.past) }}
{{- with $g.events }}
{{ with $g.title }}### {{ . }}{{ end }}
{{ range . }}
{{- $link := and .href (ne .href "#") }}
- {{ (time.AsTime .date).Format "Mon, Jan 2, 2006" }}, {{ .type }}: {{ if $link }}[{{ .title }}]({{ .href }}){{ else }}{{ .title }}{{ end }}, {{ .location }}{{ with .time }}, {{ . }}{{ end }}{{ with .text }}. {{ . }}{{ end }}
{{- end }}
{{ end }}
{{- end }}
