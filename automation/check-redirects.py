#!/usr/bin/env python3
"""Check that every old URL in a built _redirects reaches a page in one hop.

For each path a redirect rule names, the check follows three forms the way
Netlify does: /old/, /old/index.md, and /old.md. A form fails when it ends on
a missing file (a 404) or takes more than one redirect (a chain). The two
Markdown forms are checked only when the page the old URL leads to has a
Markdown version. AI agents request the Markdown forms, and a wildcard rule
such as /old/* does not match /old.md, which is how these forms broke before.

Rules that send a path to another site are skipped. Run it after Hugo and
alias-redirects.sh, on the publish directory:

    python3 automation/check-redirects.py qdrant-landing/public
"""
import os
import re
import sys

public = sys.argv[1]
rules = []
for line in open(os.path.join(public, "_redirects")):
    parts = line.split()
    if len(parts) < 2 or line.startswith("#") or not parts[0].startswith("/"):
        continue
    code = parts[2] if len(parts) > 2 else "301"
    rules.append((parts[0], parts[1], code.endswith("!")))


def exists(path):
    path = path.split("#")[0].split("?")[0]
    full = os.path.join(public, path.lstrip("/"))
    if path.endswith("/"):
        return os.path.isfile(os.path.join(full, "index.html"))
    return os.path.isfile(full) or os.path.isfile(os.path.join(full, "index.html"))


def is_alias_page(path):
    """Hugo's alias pages are small HTML files with a meta refresh."""
    if not path.endswith("/"):
        return False
    f = os.path.join(public, path.lstrip("/"), "index.html")
    return os.path.isfile(f) and os.path.getsize(f) < 2048 and "refresh" in open(f, errors="ignore").read()


def match(path):
    """The target of the first rule that applies to path, as Netlify picks it."""
    for src, dst, forced in rules:
        if src.endswith("*"):
            if not path.startswith(src[:-1]):
                continue
            splat = path[len(src) - 1:]
        elif (path.rstrip("/") or "/") == (src.rstrip("/") or "/"):
            splat = ""
        else:
            continue
        # An unforced rule does not apply where a real page exists.
        if not forced and exists(path) and not is_alias_page(path):
            continue
        return dst.replace(":splat", splat)
    return None


def follow(path):
    """Return (redirect count, last path, whether it ends on a page or another site)."""
    hops, seen = 0, set()
    while True:
        nxt = match(path)
        if nxt is None:
            return hops, path, exists(path) and not is_alias_page(path)
        if nxt.startswith("http"):
            return hops + 1, nxt, True
        if nxt in seen or hops > 5:
            return hops, path, False
        seen.add(nxt)
        hops, path = hops + 1, nxt


old_urls = set()
for src, dst, _ in rules:
    if src.startswith("/articles_data/"):
        continue  # image folders, not pages
    base = src[:-1] if src.endswith("*") else src
    base = re.sub(r"(/index\.md|\.md)$", "/", base).rstrip("/") + "/"
    if base != "/":
        old_urls.add(base)

failures = []
for base in sorted(old_urls):
    if exists(base) and not is_alias_page(base):
        continue  # a live page, not an old URL
    if (match(base) or "").startswith("http"):
        continue  # sent to another site, which has no Markdown forms
    hops, page, _ = follow(base)
    # Markdown forms only count when the page they lead to has a Markdown version.
    md_forms = (base + "index.md", base.rstrip("/") + ".md") if exists(page.rstrip("/") + "/index.md") else ()
    for form in (base,) + md_forms:
        hops, last, ok = follow(form)
        if not ok:
            failures.append(f"404: {form} ends on {last}")
        elif hops > 1:
            failures.append(f"chain: {form} takes {hops} redirects to {last}")

print(f"check-redirects: checked {len(old_urls)} old URLs in 3 forms each")
for failure in failures:
    print(f"check-redirects: {failure}", file=sys.stderr)
sys.exit(1 if failures else 0)
