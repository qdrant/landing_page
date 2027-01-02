#!/bin/bash
# Add a 301 rule to the published _redirects for each of Hugo's alias pages.
#
# For every URL in a page's `aliases`, Hugo writes a small HTML page with a
# meta refresh. Browsers follow it, but the response is a 200, and some
# crawlers and AI agents do not follow a meta refresh. With a rule for the
# path, Netlify answers with a real 301 instead. Hugo's page stays in place
# for local previews, so the rule is forced (301!) to take precedence over it.
#
# Each alias also gets rules for its Markdown twins, /old/index.md and /old.md.
#
# The rules come from the pages Hugo wrote, not from each page's `aliases`:
# Hugo's page lists leave out pages with `build.list: never`, and Hugo also
# writes /page/1/ aliases for paginated sections, which no front matter lists.
#
# The rules replace the "# @alias-redirects" line in static/_redirects. It
# sits near the top: Netlify applies the first rule that matches, and an
# alias names the exact page the old URL now belongs to, so it comes before
# the broader hand-written patterns.
#
# Run after Hugo, with the publish directory:
#   bash ../automation/alias-redirects.sh public
set -euo pipefail

public=${1:?usage: alias-redirects.sh <publish directory>}
marker='# @alias-redirects'
grep -qx "$marker" "$public/_redirects" || { echo "alias-redirects: no '$marker' line in $public/_redirects" >&2; exit 1; }

rules=$(mktemp)
# Hugo's alias pages are 1,024 bytes or less (the largest is about 530), so the
# size test skips every real page without opening it.
find "$public" -name '*.html' -size -2k -print0 |
  { xargs -0 grep -l -E 'http-equiv="?refresh' || true; } |
  LC_ALL=C sort |
  while read -r file; do
    target=$(sed -n -E '/url=/{s#.*url=(https?://[^/" >]*)?([^" >]*).*#\2#p;q;}' "$file")
    path=${file#"$public"}
    path=${path%index.html}
    if [ -z "$target" ]; then
      echo "alias-redirects: skipped $path (its alias page has no target)" >&2
    elif [ -f "$public${path}index.md" ]; then
      # Hugo does not report an alias that replaced a page's HTML; its Markdown shows it.
      echo "alias-redirects: $path is an alias and also a page URL; remove one" >&2
      exit 1
    elif [ "$path" != "$target" ]; then
      echo "$path  $target  301!"
      if [ -f "$public${target}index.md" ]; then echo "${path}index.md  ${target}index.md  301!"; fi
      if [ -f "$public${target%/}.md" ]; then echo "${path%/}.md  ${target%/}.md  301!"; fi
    fi
  done > "$rules"

# Every build has alias pages. No rules means the search above no longer finds
# them, for example after a change to Hugo's alias page, so stop the build.
[ -s "$rules" ] || { echo "alias-redirects: found no alias pages in $public" >&2; rm -f "$rules"; exit 1; }

awk -v marker="$marker" -v rules="$rules" '
  $0 == marker { while ((getline line < rules) > 0) print line; next }
  { print }
' "$public/_redirects" > "$public/_redirects.tmp"
mv "$public/_redirects.tmp" "$public/_redirects"
echo "alias-redirects: added $(wc -l < "$rules" | tr -d ' ') rules to $public/_redirects"
rm -f "$rules"
