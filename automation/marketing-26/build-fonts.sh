#!/usr/bin/env bash
# Builds the marketing-26 web fonts from the brand kit's font files.
#
# The kit (qdrant-brand-kit, pinned in themes/qdrant-2024/package.hugo.json) ships Mona Sans as one
# 1.4 MB variable TTF with four axes. The website needs only two of them, so this script:
#   - pins the italic axis to upright (ital=0) and the width axis to normal (wdth=100), keeping weight and
#     optical size (the Display family is the same file at opsz 72);
#   - subsets to Latin, Latin-1, Latin Extended-A, and common punctuation, keeping every OpenType feature
#     (ss05 and ss06 must stay on, tnum for numbers);
#   - writes woff2.
# The output is committed, so the Netlify build needs no Python. Run this again after bumping the kit if its
# fonts changed, and commit the result.
#
# Needs: Python 3 with fonttools and brotli (pip install fonttools brotli). Set PYTHON to use another
# interpreter, for example a virtualenv.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
SRC="$ROOT/qdrant-landing/node_modules/qdrant-brand-kit/primitives/typography/fonts"
OUT="$ROOT/qdrant-landing/themes/qdrant-2024/assets/marketing-26/fonts"
PYTHON="${PYTHON:-python3}"

if [ ! -d "$SRC" ]; then
  echo "Brand kit fonts not found at $SRC. Run npm install in qdrant-landing first." >&2
  exit 1
fi
if ! "$PYTHON" -c "import fontTools, brotli" 2>/dev/null; then
  echo "fonttools and brotli are required: $PYTHON -m pip install fonttools brotli" >&2
  exit 1
fi

UNICODES="U+0000-00FF,U+0100-017F,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2190-2199,U+2212,U+2215"
TMP="$(mktemp -d "${TMPDIR:-/tmp}/marketing-26-fonts.XXXXXX")"
trap 'rm -rf "$TMP"' EXIT
mkdir -p "$OUT"

# Mona Sans: upright, normal width, weight 200-900, optical size kept.
"$PYTHON" -m fontTools.varLib.instancer "$SRC/MonaSansVF[wdth,wght,opsz,ital].ttf" ital=0 wdth=100 \
  -o "$TMP/mona-sans.ttf" --quiet
"$PYTHON" -m fontTools.subset "$TMP/mona-sans.ttf" --unicodes="$UNICODES" --layout-features='*' \
  --flavor=woff2 --output-file="$OUT/mona-sans.woff2"

# Mona Sans Mono: weight axis only already.
"$PYTHON" -m fontTools.subset "$SRC/MonaSansMonoVF[wght].ttf" --unicodes="$UNICODES" --layout-features='*' \
  --flavor=woff2 --output-file="$OUT/mona-sans-mono.woff2"

cp "$SRC/OFL-MonaSans.txt" "$OUT/OFL-MonaSans.txt"
ls -l "$OUT"
