{{- $id := cond .IsNamedParams (.Get "id") (.Get 0) -}}
[{{ .Get "title" | default "Watch on YouTube" }}](https://www.youtube.com/watch?v={{ $id }})
