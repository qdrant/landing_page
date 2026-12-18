#!/usr/bin/env python3

# Check that internal links to a page end in a slash. Runs on every PR after
# the lychee link check (see .github/workflows/internal-dead-links.yml).
#
# Lychee checks the built files in public/, where /docs/page and /docs/page/
# resolve to the same index.html. On qdrant.tech, the first one is a redirect.
# This script fails on such links so that they point at the final URL.
#
# Usage: check-trailing-slash.py <public dir> [<site base URL>]

import os
import re
import sys
from urllib.parse import unquote, urlsplit

HTML_LINK = re.compile(r"""(?:href|src)\s*=\s*["']?([^"'\s>]+)""", re.IGNORECASE)
MARKDOWN_LINK = re.compile(r"\]\(\s*<?([^)\s>]+)")


def links(path, text, base_url):
    if path.endswith(".html"):
        yield from HTML_LINK.findall(text)
    else:
        yield from MARKDOWN_LINK.findall(text)
        if base_url:
            yield from re.findall(re.escape(base_url) + r"[^\s)\]\"'<>]*", text)


def main():
    root = os.path.abspath(sys.argv[1])
    base_url = sys.argv[2].rstrip("/") if len(sys.argv) > 2 else ""
    errors = 0

    for directory, _, files in os.walk(root):
        relative = os.path.relpath(directory, root).replace(os.sep, "/")
        page_dir = "/" if relative == "." else "/" + relative + "/"
        for name in files:
            if not name.endswith((".html", ".md", ".txt")):
                continue
            path = os.path.join(directory, name)
            with open(path, encoding="utf-8", errors="replace") as f:
                text = f.read()
            for link in set(links(path, text, base_url)):
                target = link
                if base_url and target.startswith(base_url):
                    target = target[len(base_url):] or "/"
                parts = urlsplit(target)
                if parts.scheme or parts.netloc or not parts.path or parts.path.endswith("/"):
                    continue
                url_path = os.path.normpath(os.path.join(page_dir, unquote(parts.path)))
                target_dir = os.path.join(root, url_path.lstrip("/"))
                if os.path.isfile(os.path.join(target_dir, "index.html")):
                    errors += 1
                    print(f"{os.path.relpath(path, root)}: {link} (add a trailing slash)")

    if errors:
        print(f"{errors} link(s) without a trailing slash")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
