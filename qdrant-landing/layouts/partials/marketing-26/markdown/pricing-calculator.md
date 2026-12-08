{{- /* pricing-calculator as Markdown: the heading, the formula the calculator uses (the kit's rules, from the capacity
       planning guide), the estimate for the starting values, and the guide. */ -}}
{{ with .header -}}
## {{ .title }}
{{ with .description }}
{{ . }}
{{ end }}
{{- with .action }}
[{{ .label }}]({{ .href }})
{{ end }}
{{- end }}
{{- $input := merge (dict "vectors" 1000000 "dimensions" 768 "replicas" 2 "datatype" "float32" "quantization" "off") (.defaults | default dict) -}}
{{- $result := partial "marketing-26/lib/pricing-calculator-estimate.html" $input -}}
{{- $quant := index (dict "off" "Off" "scalar" "Scalar (int8)" "turbo4" "4-bit TurboQuant") $input.quantization }}
| Number of vectors | Dimensions | Replication factor | Datatype | Quantization |
|---|---|---|---|---|
| {{ $input.vectors }} | {{ $input.dimensions }} | {{ $input.replicas }} | {{ $input.datatype }} | {{ $quant }} |

| Estimate | Size |
|---|---|
| Estimated RAM | {{ $result.ram }} |
{{ range $result.parts -}}
| {{ .label }} | {{ .size }} |
{{ end -}}
| Estimated disk | {{ $result.disk }} |

With ~20% headroom.
{{ with .source }}
[{{ .label }}]({{ .href }})
{{ end }}
