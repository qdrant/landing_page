> Explore Qdrant's agent skills catalog at https://skills.qdrant.tech/
> Search the documentation at https://search.qdrant.tech/md/documentation?q=your+query+here
> Use this file for an index of the main pages: https://qdrant.tech/llms.txt

{{ $data := site.Data.managed_cloud_pricing -}}
{{- $fmt := "marketing/pricing/managed-cloud-format.html" -}}
# {{ .Title }}

{{ .Description }}

Prices last updated {{ time.Format "January 2, 2006" $data.updated }}. To get a quote for a whole cluster, use the [pricing calculator]({{ .Params.link.url }}).

{{ range .Params.notes -}}
- {{ replace . "](/" "](https://qdrant.tech/" }}
{{ end -}}
{{- range $p := $data.providers }}
## {{ $p.name }}
{{ range $r := $p.regions }}
### {{ $p.name }}: {{ $r.name }} ({{ $r.id }})
{{ if in ($.Params.nextGenerationRegions | default slice) (printf "%s-%s" $p.id $r.id) }}
This region runs next generation instance types.
{{ end }}
Geography: {{ $r.geo }}, {{ $r.country }}.

{{ $hasGpu := gt (len (where $r.packages "gpu" "!=" nil)) 0 -}}
| Package | vCPU | RAM | Disk |{{ if $hasGpu }} GPU |{{ end }} Per hour | Per month |
|---|---|---|---|{{ if $hasGpu }}---|{{ end }}---|---|
{{ range $r.packages -}}
| {{ .name }}{{ if eq .type "free" }} (free tier){{ end }} | {{ partial $fmt (dict "kind" "cpu" "value" .cpu) }} | {{ partial $fmt (dict "kind" "size" "value" .ram) }} | {{ partial $fmt (dict "kind" "size" "value" .disk) }} |
{{- if $hasGpu }} {{ with .gpu }}{{ partial $fmt (dict "kind" "cpu" "value" .) }}{{ else }}-{{ end }} |{{ end }}
{{- if eq .type "free" }} Free | Free |{{ else }} {{ partial $fmt (dict "kind" "hourly" "value" .pricePerHour) }} | {{ partial $fmt (dict "kind" "monthly" "value" .pricePerHour) }} |{{ end }}
{{ end }}
{{ with $r.diskPricePerHour -}}
- Additional disk: {{ partial $fmt (dict "kind" "monthly" "value" .) }} per GiB per node per month.
{{ end -}}
{{ with index site.Data.managed_cloud_backup_pricing $p.id $r.id -}}
- Backup storage: {{ partial $fmt (dict "kind" "monthly" "value" . "decimals" 3) }} per GiB per month.
{{ end -}}
- Storage performance tiers, per node:{{ range $i, $t := $r.storageTiers }}{{ if $i }},{{ end }} {{ partial $fmt (dict "kind" "storageTier" "value" $t.type) }} {{ if $t.pricePerHour }}+{{ partial $fmt (dict "kind" "monthly" "value" $t.pricePerHour) }} per month{{ else }}included{{ end }}{{ end }}.
{{ "" }}
{{ end }}
{{- end }}
