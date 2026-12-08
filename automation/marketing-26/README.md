# marketing-26 automation

Scripts for the 2026 marketing design (`themes/qdrant-2024/assets/marketing-26/`).

## build-fonts.sh

Makes the website's fonts from the brand kit's: woff2 subsets of Mona Sans
(weight and optical size axes, Latin) and Mona Sans Mono, written to
`themes/qdrant-2024/assets/marketing-26/fonts/`. The output is committed, so the
Netlify build needs no Python.

Run it after bumping the kit (`themes/qdrant-2024/package.hugo.json`) if the
kit's fonts changed, then commit the result:

```bash
cd qdrant-landing && npm install && cd ..
pip install fonttools brotli
automation/marketing-26/build-fonts.sh
```
