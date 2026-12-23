{{- $path := .Get 0 -}}
{{- $body := readFile $path -}}
{{- /* The sparse retrieval diagrams use adjacent spans for terms and weights.
       Keep the diagram rows and captions readable. Leave Markdown
       includes (including tables and fenced code) byte-for-byte intact. */ -}}
{{- if and (eq (path.Ext $path) ".html") (findRE `^\s*<figure class="(snr|sef)-figure"` $body) -}}
  {{- $body = replaceRE `<img [^>]*class="[^"]*sef-dark"[^>]*>` "" $body -}}
  {{- $body = replaceRE `<img [^>]*src="([^"]+)"[^>]*alt="([^"]+)"[^>]*>` "![$2]($1)" $body -}}
  {{- /* The BM25 fraction bar is drawn in CSS. */ -}}
  {{- $body = replaceRE `<div class="snr-frac"><span>(.*?)</span><span>(.*?)</span></div>` "($1) / ($2)\n" $body -}}
  {{- $body = replaceRE `<sub>(.*?)</sub>` "_{$1}" $body -}}
  {{- $body = replaceRE `<sup>(.*?)</sup>` "^{$1}" $body -}}
  {{- $body = replaceRE `<div[^>]*>|</(div|li|p|figcaption)>|<br\s*/?>` "\n" $body -}}
  {{- $body = replaceRE `</(span|strong)>` " " $body -}}
  {{- range split $body "\n" -}}
    {{- with . | plainify | htmlUnescape | strings.TrimSpace }}{{ . }}{{ "  \n" }}{{ end -}}
  {{- end -}}
{{- else -}}
  {{- $body -}}
{{- end -}}
