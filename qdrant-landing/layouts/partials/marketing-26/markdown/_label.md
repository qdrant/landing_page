{{- /* A bold lead-in for a list item: the label and a colon, or the label alone when it already ends a sentence
       ("Each device carries its own shard."). Params: the label (string). */ -}}
**{{ . }}{{ if not (findRE `[.?!:]$` .) }}:{{ end }}** {{/* */ -}}
