# Index
- [Running locally](#running-locally)
  - [Prerequisites](#prerequisites)
    - [Required](#required)
    - [Needed only for development](#needed-only-for-development)
      - [Updating npm dependencies via hugo](#updating-npm-dependencies-via-hugo)
  - [Run](#run)
  - [Run with drafts](#run-with-drafts)
  - [Build css from scss](#build-css-from-scss)
- [Content Management](#content-management)
  - [Main Page](#main-page)
    - [Customers/Partners Logos](#customerspartners-logos)
  - [Articles](#articles)
    - [Metadata](#metadata)
    - [Preview image mechanism](#preview-image-mechanism)
    - [Article preview](#article-preview)
  - [Documentation](#documentation)
    - [Metadata](#metadata-1)
    - [Product and version tags](#product-and-version-tags)
    - [Preview images for documentation pages](#preview-images-for-documentation-pages)
    - [Documentation sidebar](#documentation-sidebar)
      - [Delimiter](#delimiter)
      - [External link](#external-link)
      - [Reference](#reference)
      - [Learning Content: Hosted in Learn, Listed Everywhere](#learning-content-hosted-in-learn-listed-everywhere)
      - [Params](#params)
  - [Blog](#blog)
    - [Images](#images)
    - [Important notes](#important-notes)
  - [Agenda](#agenda)
  - [Demo](#demo)
    - [Add a demo](#add-a-demo)
    - [Add a filter](#add-a-filter)
  - [Shortcodes 🧩🧩🧩](#shortcodes-)
    - [Built-in shortcodes](#built-in-shortcodes)
    - [Custom shortcodes](#custom-shortcodes)
      - [🧩 Agents-only content](#-agents-only-content)
      - [🧩 Card](#-card)
      - [🧩 Grid Row](#-grid-row)
      - [🧩 Banner](#-banner)
      - [🧩 Code Snippets Widget](#-code-snippets-widget)
        - [📁 Directory Structure](#-directory-structure)
        - [▶️ Example Usage](#-example-usage)
        - [⚙️ Parameters](#-parameters)
        - [🖥️ Deployment Variants](#-deployment-variants)
        - [📄 Markdown Output](#-markdown-output)
      - [🧩 Tabs](#-tabs)



# Running locally

## Prerequisites

### Required

- [Hugo](https://gohugo.io/getting-started/installing/)

### Needed only for development

- [Node.js](https://nodejs.org/en/download/)
- [npm](https://www.npmjs.com/get-npm)
- [Dart Sass](https://sass-lang.com/install) - Don't use the npm package `sass` as it's a different implementation of Sass

#### Updating npm dependencies via hugo

1. Go to `qdrant-landing/themes/qdrant-2024/package.hugo.json` and configure desired versions of npm packages.
2. Run `hugo mod npm pack` to update the `qdrant-landing/themes/qdrant-2024/package.json` file from `qdrant-landing/themes/qdrant-2024` directory.
3. Go to `qdrant-landing` and run `hugo mod npm pack` again to update global `package.json` file.
4. Run `npm install` to install the updated dependencies.



## Run

```bash
./run.sh
```

Open http://localhost:1313/ in your browser.

### Run with drafts

If your changes are not shown on the site, check if your markdown file has `draft: true` in the header.

Drafts are not shown by default. To see drafts, run the following command:

```bash
cd qdrant-landing
hugo serve -D
```

## Build css from scss

For the previous theme, it was required to build CSS files. We don't need to build CSS from SCSS anymore explicitly. It's done automatically by Hugo using Dart Sass, which should be installed on your machine to see results).

# Content Management

To add new content to the site, you need to add a markdown file to the corresponding directory. The file should have a header with metadata. See examples below.

Do not push changes to the `master` branch directly. Create a new branch and make a pull request.

If you want to make your changes live, you need to merge your pull request to the `master` branch. After that, the changes will be automatically deployed to the site.

## Main Page

### Customers/Partners Logos

To add a customer logo to the marquee on the main page:

1. Add a logo to `/qdrant-landing/static/content/images/logos` directory. The logo should be in PNG format and have a transparent background and a width of 200px. The color of the logo should be `#B6C0E4`.

2. Add a markdown file to `content/stack` directory using the next command (replace `customer-name` with the name of the customer):

``` bash
cd qdrant-landing
hugo new --kind customer-logo stack/customer-name.md
```

Edit the file if needed.

3. If the total number of slides changed - update `static/css/main.scss` file. Find line:

```scss
@include marquee.base(80px, 200px, 13, 6, 20px, false, 50s);
```

and change 13 to the number of logos.

Rebuild CSS from SCSS (see instructions [above](#build-css-from-scss)).

4. To change order of the logos - add or change `weight` parameter in the markdown files in `/qdrant-landing/content/stack` directory.


## Articles

### Metadata

Articles are written in markdown and stored in `content/articles` directory. Each article has a header with metadata:

```yaml
---
title: Here goes the title of the article #required
short_description: Short description of the article
description: This is a longer description of the article, you can get a little bit more wordly here. Try to keep it under 140 characters. #required
social_preview_image: /articles_data/cars-recognition/social_preview.jpg # This image will be used in social media previews, should be 1200x630px. Required.
small_preview_image: /articles_data/cars-recognition/icon.svg # This image will be used in the list of articles at the footer, should be 40x40px
preview_dir: /articles_data/cars-recognition/preview # This directory contains images that will be used in the article preview. They can be generated from one image. Read more below. Required.
weight: 10 # This is the order of the article in the list of articles at the footer. The lower the number, the higher the article will be in the list.
author: Yusuf Sarıgöz # Author of the article. Required.
author_link: https://medium.com/@yusufsarigoz # Link to the author's page. Required.
date: 2022-06-28T13:00:00+03:00 # Date of the article. Required.
draft: false # If true, the article will not be published
keywords: # Keywords for SEO
  - vector databases comparative benchmark
  - benchmark
  - performance
  - latency
---
```

### Retiring an Article Without Breaking Links

Keep the article, its original URL, aliases, publication date, and assets. Add
the following front matter to archive it while keeping HTML and Markdown available:

```yaml
retired: true
hideFromList: true
sitemapExclude: true
build:
  list: never
  render: always
# Optional resource for readers; this does not redirect the archived page.
retired_resource:
  title: Full-Text Search Documentation
  url: /documentation/search/text-search/full-text-search/
```

`retired` adds the same archive notice to HTML and Markdown. Use `retired_note`
for necessary historical context. `hideFromList` excludes article cards, and
`build.list: never` excludes automatic collections, including RSS feeds.
`sitemapExclude` adds HTML `noindex` and excludes the page from the sitemap and
`llms.txt`.

Add `X-Robots-Tag: noindex` rules in `qdrant-landing/assets/netlify/_headers` for
`/articles/<slug>/*` and `/articles/<slug>.md`. The wildcard covers HTML and
`index.md`; the separate rule covers the `/path.md` copy Hugo also publishes.
Hugo writes that file into `public/_headers`, so do not add one to `static/`.
Preserve existing alias routes and cover their HTML paths too. Do not block
crawling in `robots.txt`: crawlers need to fetch the indexing directive.
Replace active recommendations with maintained content; historical references
can continue linking to the archive.

### Preview image mechanism

Preview image for each page is selected based on the following places in the following order:

- If the document has param `social_preview_image` - it will be used as the preview image
- If there is a file `static/<path-to-section>/<file-name>-social-preview.png` - it will be used as the preview image
- Global `preview_image = "/images/social_preview.png"` will be used as the preview image

### Article preview

Article preview is a set of images that will be used in the article preview. They can be generated from one image. To generate preview images, you need to have [ImageMagick](https://imagemagick.org/index.php) and [cwebp](https://developers.google.com/speed/webp/download) installed.

You can install `cwebp` with the following command:

```bash
curl -s https://raw.githubusercontent.com/Intervox/node-webp/latest/bin/install_webp | sudo bash
```

For **macOS**, you'll have to install `coreutils` too.

```
brew install coreutils
```

#### Prepare preview image

For the preview use an image with an aspect ratio of 3 to 1 in JPG or PNG format. With a resolution not smaller than 1200x630px. The image should illustrate in some way the article's core idea. Fill free got creative. Check out that the most important part of the image is in the center.

#### Generating preview images

To generate preview images, run the following command from the root of the project:

```bash
bash -x automation/process-article-img.sh <path-to-image> <alias-for-the-article>
```

For example:

```bash
bash -x automation/process-article-img.sh ~/Pictures/my_preview.jpg filterable-hnsw 
```

This command will create a directory `preview` in `static/article_data/filterable-hnsw` and generate preview images in it. If the directory `static/article_data/filterable-hnsw` doesn't exist, it will be created. If it exists, only files in the children `preview` directory will be affected. In this case, preview images will be overwritten. Your original image will not be affected.

For **macOS** you'll have to make 2 adjustements to `process-img.sh` script which is run by `process-article-img.sh` script:

1. Exchange `stat -c %Y` with `stat -f %m`;
2. Exchange `realpath` with `grealpath`.

#### Preview images set

Preview images set consists of the following images:

`preview.jpg` - 530x145px (used on the article preview card **for browsers, not supporting webp**)
`preview.webp` - 530x145px (used on the article preview card **for browsers, supporting webp**)
`title.jpg` - 898x300px (used on the article's page as the main image before the article title **for browsers, not supporting webp**)
`title.webp` - 898x300px (used on the article's page as the main image before the article title **for browsers, supporting webp**)
`social_preview.jpg` - 1200x630px (used in social media previews)

## Documentation

### Metadata

Documentation pages are written in markdown and stored in `content/documentation` directory. Each page has a header with metadata:

```yaml
---
title: Here goes the title of the page #required
weight: 10 # This is the order of the page in the sidebar. The lower the number, the higher the page will be in the sidebar.
canonicalUrl: https://qdrant.io/documentation/ # Optional. This is the canonical URL of the page.
hideInSidebar: true # Optional. If true, the page will not be shown in the sidebar. It can be used in regular documentation pages and in documentation section pages (_index.md).
nav_title: Short label # Optional. Replaces the title in the sidebar only. The H1, the tab title, and the examples library keep `title`.
nav_parent: first-part # Optional. The file name of a page in the same section. Nests this page under it, for the parts of a series.
---
```

`nav_parent` supports one level of nesting, and the parent must be a visible page of the same section, not a reference stub or another child. The build fails when it names a page that doesn't qualify. The parent's own link opens its page, so make the first part of a series the parent. Pages nested under a subsection (a folder with its own `_index.md`) ignore `nav_parent`.

### Product and version tags

Tag a section of a documentation page with the products it applies to, the version it's available as of, or both, by adding attributes to its heading:

```markdown
## Quantization {products="clusters"}
## Quantization {version="1.9.0"}
## Quantization {products="clusters[1.20.0], edge[0.9.0], serverless"}
## Quantization {products="clusters, hybrid-cloud, !serverless"}
## Quantization {products="!serverless"}
```

- `products`: one or more product keys from `data/products.yaml`, separated by commas or spaces. To give a product a version, add it in brackets after the key. To name a product the section does not apply to, prefix its key with `!`. Negated products can't have a version.
- `version`: for sections that only need to be labeled for a version (where the product is implied or clear from the context). For product-specific sections, use bracketed versions instead.

How it's rendered:

- The HTML page shows an italic note under the heading, for example *Only applies to dedicated clusters as of v1.20.0.* or *Applies to Qdrant Edge as of v0.9.0, dedicated clusters as of v1.20.0, and Serverless.* "Only" is used when exactly one product is listed. Negated products are named in a separate sentence, for example *Applies to dedicated clusters and Hybrid Cloud. Does not apply to Serverless.* or *Does not apply to Qdrant Edge or Serverless.*
- The Markdown output (`index.md`) wraps the section in `<only-applies-to products="...">` and `</only-applies-to>` tags, and the attributes are removed from the heading.

A section runs to the next heading of the same or a higher level, so its subsections are included.

The build fails on an unknown or repeated product (including one that's both listed and negated), a version on a negated product, a malformed version, or any heading attribute other than `id`, `class`, `products`, and `version`. To add a product, add a `key` and `label` to `data/products.yaml`. The list order is the order products are named in the note.

### Preview images for documentation pages

Branded individual preview images for documentation pages might be auto-generated using the following command:

(from the root of the project)

```bash
bash -x automation/generate-all-docs-preview.sh
```

It will automatically insert the documentation Section name and Title of the page into the preview.
If there is a custom background for the image - it should be placed in the `static/documentation/<section-name>/<page>-bg.png`.
<!-- (Use midjourney and one of the styles https://www.notion.so/qdrant/Midjourney-styles-a8dbc94761a74bb287a8a8ad05d593d1 to generate the background) -->

If there is no custom background - a random default background will be used.

Generated images will be placed in the `static/documentation/<section-name>/<page>-social-preview.png`.

To re-generate the preview image, remove the previously generated one and re-run the command.

### Documentation sidebar

#### Delimiter

To create a delimiter in the sidebar, use the following command:

``` bash
cd qdrant-landing
hugo new --kind delimiter documentation/<delimiter-title>.md
```

It will create a file `content/documentation/<delimiter-title>.md`.

To put a delimiter to the desired place in the sidebar, set the `weight` parameter to the desired value. The lower the value, the higher the delimiter will be in the sidebar.

#### External link

To create an external link in the sidebar, use the following command:

``` bash
cd qdrant-landing
hugo new --kind external-link documentation/<link-title>.md
```

It will create a file `content/documentation/<link-title>.md`. Open it and set the `external_link` parameter to the desired value.

#### Reference

A reference file lists a page from another part of the docs in this sidebar, without moving it. Copy `ref-faq.md` and set `reference` (the target's source path, such as `/documentation/faq`), `weight`, and `partition`. Add `expand: true` to show a target section as a dropdown of its pages. A reference publishes no page, so it adds no URL.

#### Learning Content: Hosted in Learn, Listed Everywhere

Guides and tutorials are hosted in Learn (`partition: learn`). Develop, Deploy, and Ecosystem list guide topics and tutorial categories with expanded reference files named `ref-<part>-<guides|tutorials>-<topic>.md`. To show a topic or category in another sidebar, add a reference file; do not move the pages. Guides on search design, evaluation, and tuning go in Develop, deployment and operations guides in Deploy, and industry guides (`guide_group: industry`) in Ecosystem. Tutorial categories are use cases. Develop lists Get Started, Search Quality, RAG & Agents, Multimodal Search, Recommendations, and Filtering & Data Modeling. Ecosystem lists RAG & Agents and Data Ingestion. Deploy lists Operations & Scale.

A section is a tutorial category when its `_index.md` sets `learning_kind: examples`. Except for Operations & Scale, the categories (`tutorials-get-started/` and the others) hold only reference files with `learning_kind: reference`, one per tutorial, and the reference's `weight` sets the order. The tutorial files stay in their original folders (`tutorials-basics/`, `tutorials-develop/`, `tutorials-search-engineering/`, `tutorials-build-essentials/`, `examples/`, `send-data/`, and `search-precision/`), which are not categories and are never rendered. To add a tutorial, put the file in one of those folders with `partition: learn`, then add a reference file to one category. A category page lists its tutorials with `{{< tutorial-list >}}`. For a multipart series, add a reference for the first part only: the other parts set `nav_parent` to the first part's file name and take its category, breadcrumbs, and sidebar entry. The build fails, naming the file, when a guide or tutorial is not hosted in Learn, or a topic or category is in no sidebar.

A Learn page opened from a Develop, Deploy, or Ecosystem sidebar or page keeps that sidebar; direct visits and crawlers get the Learn sidebar (`documentation/learn/context.html`, `assets/docs/js/nav-intent.js`, and `assets/docs/js/learn-context.js`). A script that writes `history.state` on a docs page must keep the tab with `keepContextState()` from `assets/docs/js/nav-context-keys.js`.

#### Params

Additionally, to the standard Hugo front matter params, we have the following params:

```yaml
hideInSidebar: true
```

If `true`, the page will not be shown in the sidebar. It can be used in regular documentation and section pages (_index.md).

### Learn

The Learn portal (`/learn/`) groups four resources: Guides, Tutorials & Examples, Courses, and Technical Articles, with a link to videos on YouTube. The sidebar for `partition: learn` pages is built by `themes/qdrant-2024/layouts/partials/documentation/learn-menu.html` from the content below.

Search on `partition: learn` pages covers Articles, Courses, guide sections, and tutorial sections; the `learn-search-sections` meta tag supplies those paths. Develop and Deploy continue to share the `develop,deploy,cloud,qdrant` documentation search scope.

The Guides and Tutorials & Examples hubs show the three most recently published dated pages in their collections. Set `date` (or `publishDate`) in a page's front matter to include it; undated pages remain in the full listings. Content moves do not reset publication dates. The initial three tutorial dates come from their original addition commits.

#### Guides

To add a guide, copy an existing guide into a new Markdown file in the appropriate topic directory. Use a descriptive, hyphenated filename, such as `my-guide.md`, and set `draft: true` while writing. Remove copied `aliases` and any metadata specific to the original guide, such as `guide_series` for a standalone guide.

Choose the directory that matches the guide:

| Topic | Directory under `content/documentation/` |
| --- | --- |
| Search Design | `search-design/` |
| Search Evaluation | `search-evaluation/` |
| Search Tuning | `search-tuning/` |
| Deploy and Scale | `deploy-and-scale/` |
| Operate and Maintain | `operate-and-maintain/` |
| E-commerce Search (industry) | `ecommerce-search/` |

1. Fill in the title, `short_description` (card summary), `description` (search/social summary), and Markdown body. Keep the guide directly inside its topic directory.
2. Set `date` to the publication date, remove or update any copied `publishDate`, and choose a unique positive `weight` within the topic. Lower weights appear first; gaps such as 10, 20, 30 make later insertions easier.
3. Preview with the existing Hugo development server. Drafts require the server's `--buildDrafts` / `-D` option. Set `draft: false` when the guide is ready for publication, then submit the normal content PR.

The topic's `_index.md` cascades `partition: learn` and `learning_kind: guides` to its pages; do not repeat these fields in individual guides. No menu, catalog, or template edits are needed for a new guide in an existing topic:

- **Browse Guides by Topic**, the **topic landing page**, and the **Learn sidebar** list the topic's published pages by `weight`. `hideInSidebar: true` only hides the sidebar entry.
- **Recently Published** shows the three newest dated guides across all topics, sorted by Hugo's `PublishDate`: explicit `publishDate` takes precedence over `date`. Editing a guide or changing its weight does not make it recent. Undated guides remain in the full listings. Drafts and future publications are excluded from normal builds unless the corresponding Hugo build flags are enabled.
- **Markdown directories** are generated from the same topic pages.
- **Start with a Practical Guide** is curated in `content/documentation/guides-tab.md`. Each card references a guide by `page`; its title and URL come from that page, while its summary, icon, and button text remain customizable. Topic banner buttons are also curated.

Set `guide_series: true` only on pages that form an ordered series. The section's `guide_series_title` names the series, and `weight` sets the order of the numbered cards and the previous/next links. Standalone guides do not need this flag.

To add a new topic, copy an existing topic's `_index.md` into a new directory under `content/documentation/`. Update its title, descriptions, weight, icon, banner links, and `guide-cards` section path. Retain `partition: learn`, `learning_kind: guides`, their `cascade` defaults, and `layout: guides`. The overview and sidebar discover the new topic automatically; `layout: guides` also generates its Markdown directory. Set `guide_group: industry` on an industry topic, and add a reference file for the topic in a docs sidebar.

When moving an existing page into a guide topic, preserve its original date, add its former URL to `aliases`, add a wildcard redirect in `static/_redirects` (`/old-path/* /new-path/:splat 301!`), and update internal links. The wildcard covers HTML and Markdown, and `301!` takes precedence over Hugo's generated alias files. Put specific page redirects before broader section redirects.

#### Tutorials & Examples

`/learn/examples/` automatically lists published pages marked `learning_kind: examples`, ordered by title. The existing `tutorials-*` sections and `documentation/examples/` supply that marker through their `_index.md` cascade. Pages keep their original URLs.

To add a tutorial:

1. Create a Markdown page in the appropriate tutorial section, or copy an existing tutorial and remove its old aliases and publication dates. Use `draft: true` while writing.
2. Fill in `title`, `short_description` (or `description`), and `stack`. A reference file in a category sets its category. Add optional `keywords` for collection search and `example_resources` for direct code or notebook links.
3. Set `date` (or `publishDate`) to the publication date and preview with the existing Hugo server (`--buildDrafts` / `-D` includes drafts). Set `draft: false` when ready and submit the normal content PR.

```yaml
stack:
  - Python
  - FastEmbed
# Optional; each URL must also appear in the tutorial body.
example_resources:
  - label: Open Notebook
    url: https://github.com/qdrant/examples/blob/master/code-search/code-search.ipynb
```

No separate catalog entry is needed. The listing, Category and Stack filters, Learn search scope, and Markdown directory all use the same discovered pages. Recently Published selects the three newest dated tutorials by `PublishDate`; editing a tutorial does not change its publication date. Normal builds exclude drafts and future publications.

A tutorial outside these sections can opt in by setting `learning_kind: examples` and `partition: learn` in its front matter. A non-tutorial inside them can opt out with `learning_kind: reference`. `hideInSidebar` hides a tutorial from every sidebar, including Learn, but not from the gallery.

The build reports missing stacks or descriptions, and resource URLs that no longer appear in the tutorial body. `example_resources` is separate from Hugo's reserved `resources` field for page bundle configuration.

Only `tutorials-search-engineering/_index.md` may declare the old hub aliases `/documentation/how-to/` and `/documentation/tutorials/`. Hugo writes one alias page per URL, so a second page with the same alias overwrites it.

##### Interactive tutorials in the docs layout

Run this from `qdrant-landing/` to create a draft.

```bash
hugo new content --kind interactive-tutorial documentation/tutorials-search-engineering/my-tutorial.md
```

Create the category reference in the same change. For example, copy [the Search Quality reference](qdrant-landing/content/documentation/tutorials-search-quality/ref-ecommerce-search.md) to `content/documentation/tutorials-search-quality/ref-my-tutorial.md`, set `reference: /documentation/tutorials-search-engineering/my-tutorial`, and choose a sidebar `weight`.

Keep `draft: true` on **both files** until publication. The draft preview needs the reference to place the tutorial in a category. Production excludes the draft page, so a published reference to it breaks the build. Publish both files together.

The page keeps the regular docs header, breadcrumbs, left sidebar, feedback, and footer. Use a short `nav_title` for the sidebar and final breadcrumb. Copy as Markdown shares the breadcrumb row on desktop and sits under it on phones. The other page actions follow the tutorial.

- Set `tutorial_style: interactive` on a regular tutorial. Leave `layout` unset. Only opted-in pages load the tutorial styles and only those with islands load the navigation adjustment.
- Use the flat `im` hero and end-hero pair for the page title, lead, and links. Place an optional `frame` with a Markdown table, a `card` with a snippet, or an `island` beside the text. Use `im` section and end-section pairs for steps. Link hero buttons directly to section IDs, such as `#setup`. The same components as [Geo Search](qdrant-landing/content/documentation/tutorials-search-engineering/geo-search.md) produce plain headings in Markdown.
- Keep prose, `code-snippet`, `prompt`, and `island` calls in normal Markdown with blank lines between them. Give each island a text fallback or an image with alt text that explains the result. Size interactive layouts with container queries against the article width, which changes when the sidebars appear.
- Keep the core query visible. Use [tabs](#-tabs) for alternative ways to follow along. Show Qdrant Cloud before Local Qdrant. Keep each setup self-contained and include shared Python blocks only once in Markdown. Separate consecutive snippets with prose so they stay in reading order instead of becoming language tabs.
- In **Coding agent**, use one [prompt](automation/prompts/README.md) with the tutorial's full public `index.md` URL on its own line. Ask Cloud or local first. Name Cloud MCP and the qcloud CLI as setup options. Have the agent run the code, explain what changed and why, and help readers apply the lesson to their data. Keep **Copy as Markdown** as a fallback in the tab and troubleshooting links in the agent-facing Markdown. See [the example prompt](qdrant-landing/content/documentation/headless/prompts/prepare-the-wands-collection.md).
- Put actionable setup details in the tutorial's Markdown. For Cloud, use an existing tutorial cluster or get approval to create a free one through Cloud MCP or `qcloud`. Cover browser sign-in, missing billing details, cluster readiness, and secure Database API key setup. Cloud MCP cannot issue that key. Follow the [Cloud Quickstart](qdrant-landing/content/documentation/cloud-quickstart.md).
- Wrap browser controls, download links, and instructions for using Copy as Markdown in `{{< web-only >}}...{{< /web-only >}}`. Use `agents-only` for the filename, execution order, and expected results. Keep one copy of each shared snippet outside both wrappers. Wrap any repeated copies in `web-only`. Test the code in order from the generated `index.md`.
- To emphasize changes between examples, add `highlightLines="8-12 16-17"` to a single-language `code-snippet` or an `island` with a snippet. Count from the first line of generated code, including blank lines. Chroma highlights those lines in HTML only. Copied code and Markdown stay plain.
- For editable Python, add `liveSnippet="tutorial-ecommerce-search/generated/filter/python.md"` to the island. The path is relative to `content/documentation/headless/snippets/`. For a read-only example, use `baselineSnippet` instead. The island receives the highlighted block under `[data-baseline]`. Both options include the same code in Markdown and the no-JavaScript fallback. Show one complete, copyable implementation per step so an edit cannot be overwritten by a second copy of the defaults. See [the live code editor](qdrant-landing/themes/qdrant-2024/assets/shortcodes/live-code/README.md) for numeric fields, optional lines, choices, and preview callbacks.
- Use `{{< im kind="cells" cols=2 >}}` to compare options. For an explanation beside a result, use `pairs=true` on the first `cell` to separate its paragraphs and wrap the table or figure in a `frame` inside the second cell. The [starter template](qdrant-landing/archetypes/interactive-tutorial.md) shows the complete pattern. Keep each cell understandable in sequence on phones and in Markdown.
- For related links, see the optional `im` cells in [the e-commerce tutorial](qdrant-landing/content/documentation/tutorials-search-engineering/ecommerce-search.md). Preview both HTML and `index.md`. Check the first jump to a late step on a phone and desktop before the figures have loaded.

#### Courses

The sidebar lists each section of `content/course/` by `weight`. To add an external course, create a page in `content/learn/` with `type: external-link`, `external_url`, `weight`, `partition: learn`, and `sitemapExclude: true`. The `ref-courses-*.md` files are examples.

#### Articles

An article is listed under the category page in `content/articles/<category>/_index.md` that matches its `category`. The shared article-selection helper lives in `themes/qdrant-2024/layouts/partials/documentation/articles/list.html`, so HTML and Markdown use the same collection. The five topics are Vector Search Fundamentals (`vector-search-fundamentals`), Embeddings & Machine Learning (`embedding-research`), Relevance & Evaluation (`relevance-and-evaluation`), Indexing & Storage (`qdrant-internals`), and RAG & Agents (`rag-and-agents`). Reassign articles before removing a category index, or the articles disappear from both listings.

## Blog

To add a new blog post, run the following commands:

``` bash
cd qdrant-landing
hugo new --kind blog-post blog/<post-title>.md
```

You'll see a file named `content/blog/<post-title>.md`. Open it and edit the front matter.

### Author Cards

Author cards appear after a blog post's content. Each post must opt in with an `author_profile` key.

1. Save an optimized portrait in `qdrant-landing/static/authors/`, using the author's profile key as the filename. Resize and compress the photo before adding it.
2. Add a profile to `qdrant-landing/data/authors.yaml`. Choose a unique lowercase key with hyphens, such as `dylan-couzon`. Replace the example values:

```yaml
your-profile-key:
  name: Your Name
  role: Your Role at Qdrant
  bio: Write one or two sentences in your own voice.
  image: /authors/your-profile-key.jpg
  linkedin: https://www.linkedin.com/in/your-handle/
  # x: https://x.com/your-handle
```

The `name`, `bio`, and `image` fields are required. Keep bios within 300 characters, including spaces and punctuation. Longer bios fail the build. The `role`, `linkedin`, and `x` fields are optional. Include only the social links the author uses.

3. Add the profile key to the blog post's front matter. For Dylan's card, use:

```yaml
author: Dylan Couzon
author_profile: dylan-couzon
```

Keep the existing `author` byline, including any coauthors. The `author_profile` key selects one person's card. Reuse that key across posts to update the bio in one place. Unknown keys fail the build. Posts without `author_profile` keep their existing layout. The Markdown output includes the bio and social links.

### Images

Store images for blog posts in the following subdirectory: `static/blog/<post-title>`. You can add nested directories if needed. For social media previews, use images of at least 1200x600px.

In the blog post file, you'll see:

- `preview_image`: The image that appears with the blog post. If you want different images for social media, the blog post title, or the preview, use the following properties:

  - `social_preview_image`
  - `title_preview_image`
  - `small_preview_image`

- 

### Important notes

- Add tags. While they're not shown on the blog post page, they are used to display related posts.
- If a post has `featured: true` property in the front matter this post will appear in the "Features and News" blog section. Only the last 4 featured posts will be displayed in this section. Featured posts will not appear in the regular post list.
  - If there are more than 4 `featured: true` posts (where `draft: false`), the oldest post disappears from /blog.

## Agenda

Agenda pages display event schedules with talk slots, speaker info, and break cards. Each agenda is a single markdown file containing all slots in the front matter — no separate files per talk.

To create a new agenda page:

```bash
cd qdrant-landing
hugo new --kind agenda agenda/my-event.md
```

This generates `content/agenda/my-event.md` with a starter template. Open it and fill in the front matter:

- `heading` — page title displayed on the page
- `logo` — path to the event logo shown next to the heading
- `hero_image` — hero background image at the top
- `badge_icons_path` — directory path for badge SVG icons (used by the `svg` partial)
- `description` — SEO meta description
- `subtitle` — visible text below the heading
- `date_info`, `location` — event date and venue

Each item in the `slots` list is either a **talk** or a **break**:

```yaml
slots:
  # Talk slot
  - type: talk
    title: "Talk Title"
    description: "Talk description text."
    company_logo: /img/path-to/logo.svg
    badge: "BADGE NAME"
    badge_type: qdrant       # qdrant | search | agents | edge
    badge_icon: presentation # matches SVG filename in badge_icons_path
    speaker_name: "Speaker Name"
    speaker_role: "Role, Company"
    speaker_avatar: /img/path-to/avatar.png
    duration: "20'"
    time: "10:00 AM"

  # Break slot
  - type: break
    title: "Coffee Break"
    duration: "15'"
    time: "10:30 AM"
```

Optional talk parameters:
- `company_logo_offset` — adjust logo position with `placement` (top/bottom/left/right) and `value` (px)

The layout lives at `themes/qdrant-2024/layouts/agenda/single.html` and styles at `themes/qdrant-2024/assets/marketing/css/partials/_agenda.scss`.

## Demo

Demos and filters for the `/demo` page live in `qdrant-landing/content/demo/items/_index.md`. Edit that file only — no template changes needed for new demos or filters.

### Add a demo

Append an entry under `demos:`:

```yaml
demos:
  - id: my-new-demo          # unique slug
    title: My New Demo
    description: Short description shown on the card.
    category: Semantic Search  # must match a filter field (see below)
    image: /img/demos/demo-0.png  # optional; omit for a placeholder
    github: https://github.com/org/repo  # optional; icon link on the card
    weight: 10                 # optional; same rules as Hugo page weight
    link:
      text: View Demo
      url: https://example.com/
```

`weight` follows Hugo’s built-in page weight rules: use a non-zero integer; lighter items float to the top, heavier sink to the bottom; missing or `0` weight is placed at the end. Ties break by title.

Put card images in `themes/qdrant-2024/static/img/demos/`. Provide a PNG and a matching WebP at **800×296px** (same basename, e.g. `demo-0.png` + `demo-0.webp`). Only list the PNG file in the markdown; the picture partial swaps the extension to serve WebP when available.

### Add a filter

Each filter needs a `key` that matches a field on every demo, and a `label` for the sidebar. Filter options are collected automatically from demo values unless you set `values` explicitly.

```yaml
filters:
  - key: category
    label: Categories
  - key: industry          # new filter
    label: Industries

demos:
  - id: my-new-demo
    title: My New Demo
    description: Short description shown on the card.
    category: Semantic Search
    industry: Healthcare   # same key as the new filter
    link:
      text: View Demo
      url: https://example.com/
```

Optional: `batchSize` controls how many cards show before “View More” (default `8`).

## Qdrant Stars

The `/stars/` page is built from one content file per section in `qdrant-landing/content/stars/`. Edit those files only; no template changes are needed for content updates.

| File | Section |
|---|---|
| `stars-hero.md` | Hero copy, buttons, portrait images, and optional `stats` |
| `stars-list.md` | "Meet The Stars" cards |
| `stars-projects.md` | "Projects The Community Is Building" list |
| `stars-perks.md` | Perks carousel and handbook banner |
| `stars-how-to-join.md` | "Joining Is Simple" steps |
| `stars-cta.md` | Closing call-to-action banner |

### Add a Star

Append an entry under `cards:` in `stars-list.md`. Cards render in list order, and the subtitle counts them automatically (`"{count} Members"`).

```yaml
cards:
  - name: Jane Doe
    distinguished: true          # optional; shows the Distinguished badge
    image:
      src: /img/stars/jane-doe.jpg
      alt: Jane Doe Photo
    position: AI Engineer @ Example
    description: One or two sentences about the Star's work with Qdrant.
    # Optional details, each rendered only when set:
    tags: [rag, education]       # shown as #RAG #EDUCATION
    location: Germany
    talks: 5                     # number of talks
    posts: 12                    # number of published pieces of content
```

Put photos in `themes/qdrant-2024/static/img/stars/`. They are shown as 64px circles, so a square image of at least 128×128px works best. `pageSize` sets how many cards show before "Load More" (default `8`).

### Add a project

Append an entry under `projects:` in `stars-projects.md`. `type` sets the badge: `open-source`, `product`, or `learning`.

```yaml
projects:
  - name: My Project
    author: Jane Doe
    logo: /img/stars-program/projects/my-project.png  # square, at least 96×96px
    description: One sentence about what the project does with Qdrant.
    type: open-source
```

The "Browse All Projects" link shows only when `link.url` is set.

### Stats

The hero's stats bar lists its items under `stats` in `stars-hero.md`. A stat shows only when its `value` is set, and the bar shows when at least one stat has a value; the columns adjust to the number shown. `"{count}"` in a value is replaced with the number of cards in `stars-list.md`.

```yaml
stats:
  - icon: stat-user      # icon file in themes/qdrant-2024/static/img/stars-program/icons/
    value: "{count}"     # filled in automatically
    label: Active Stars
  - icon: stat-map-pin   # also: stat-mic-vocal, stat-heart
    value: ""            # hidden until a value is added, e.g. "13"
    label: Countries
```

The page also publishes a Markdown version at `/stars/index.md`, generated from the same files by `qdrant-landing/layouts/partials/markdown-page/stars.md`.

## Shortcodes 🧩🧩🧩

Hugo lets you use built-in and custom shortcodes to simplify the creation of content. Meanwhile, **keep in mind that shortcodes make the content less portable**. If you decide to move the content to another platform, you'll need to rewrite the shortcodes. **Avoid to overuse them.**

You can use shortcodes in markdown files by enclosing the shortcode in double curly braces. For example:

```markdown
{{< shortcode-name param1="value1" param2="value2" >}}
```

### Built-in shortcodes

List of built-in shortcodes can be found in the [Hugo documentation](https://gohugo.io/content-management/shortcodes/).

If you use a shortcode in your markdown file, but it fails to render, check if the shortcode is available with the Hugo version the site is built with.

### Custom shortcodes

You can find the list of available shortcodes in the `qdrant-landing/themes/qdrant/layouts/shortcodes` directory.

#### 🧩 Agents-only content

Content wrapped in `agents-only` appears only in the Markdown output of a page
(`<url>/index.md`, the version AI agents read). The HTML page renders nothing in
its place. It works in documentation, articles, blog posts, and any other page
with a Markdown output.

Example:
```
{{< agents-only >}}
To create a collection programmatically, prefer the
[Python client](/documentation/frameworks/python/) over raw REST calls.
{{< /agents-only >}}
```

- Write the inner content as regular Markdown. It is copied into `index.md`
  as is, and internal links are rewritten to their `index.md` form like the
  rest of the page.
- Other shortcodes inside it, such as `code-snippet`, still work.
- Use it for context that helps an agent but would clutter the page for a
  human reader. Don't use it for instructions addressed to an agent: those
  belong in `documentation/headless/prompts/`.
- Use `{{< >}}`, not `{{% %}}`, so the content is not rendered as HTML.

#### 🧩 Card
- Card - variant 1

  ![](readme-assets/shortcode-card-1.png)

Example:
```
{{< card
title="Qdrant Quickstart"  
link="/documentation"  
type="Info"  // optional
icon="/icons/outline/documentation-blue.svg" 
col="6" >}}
  This guide will help you get started with Qdrant locally.  
{{< /card >}}
```

- Card - variant 2

  ![](readme-assets/shortcode-card-2.png)

Example:
```
{{< card
title="Qdrant Quickstart"  
link="/documentation"  
image="/img/brand-resources-hero.svg"  
col="6" >}}
  This guide will help you get started with Qdrant locally.  
{{< /card >}}
```

Parameters for card shortcode:
- `title` - required
- `link` -required
- `image` - optional, default null
- `type` - optional, default "Document"
- `icon` - optional, default is an icon of documents
- `col` - optional, default 12

Card variant 1 is the default; you can optionally change the icon and type, if you use `image` option, you will get variant 2, type and icon will be ignored even if given.

<hr>

#### 🧩 Grid Row

Cards should be enclosed in a row shortcode if you want to have more than one card in a row.

Example:
```
{{< grid-row >}}
  {{< card
    title="Title one"  
    link="/some-link"  
    image="some-image.svg"  
    col="6" >}}
      This is a first card.  
  {{< /card >}}
  {{< card  
    title="Title two"  
    link="/another-link"  
    image="another-image.svg"  
    col="6" >}}
      This is a second card.
  {{< /card >}}
{{< /grid-row >}}
```

Each card will take up half of the row in the example above.

<hr>

#### 🧩 Banner

![](readme-assets/shortcode-banner.png)

Example:
```
{{< banner link="/documentation" >}}  
  This guide will help you get started with Qdrant locally.  
{{< /banner >}}
```

Parameters for banner shortcode:
- `link` - required
- `cta` - optional, default "Get Started"
- `image` - optional, default "/img/rocket.svg"

<hr>

#### 🧩 Congratulations-banner

![](readme-assets/shortcode-congratulations-banner.png)

Example:
```
{{< congratulations-banner 
title="Congratulations!" 
description="You’ve reached the end of Day 0!" >}}
```

Parameters for congratulations-banner shortcode:
- `title` - required
- `description` - required
- `image` - optional, default "/img/congratulations.svg"

<hr>

#### 🧩 List

- List - variant 1

![](readme-assets/shortcode-list-1.png)

Example:
```
{{< list isCompleted="false" >}}
- Set up your Qdrant Cloud account
- Created your first Qdrant collection
- Inserted vectors with metadata
- Performed a similarity search
{{< /list >}}
```

- List - variant 2

![](readme-assets/shortcode-list-2.png)

Example:
```
{{< list isCompleted="true" >}}
- Set up your Qdrant Cloud account
- Created your first Qdrant collection
- Inserted vectors with metadata
- Performed a similarity search
{{< /list >}}
```

Parameters for list shortcode:
- `isCompleted` - optional, default "false"

<hr>

#### 🧩 Course card

- Course-card - variant 1

![](readme-assets/shortcode-course-card-1.png)

Example:
```
{{< course-card
title="Skills you’ll gain:"
image="/icons/outline/training-white.svg"
isWideList="true">}}
- Vector search fundamentals
- Performance optimization
- Hybrid and similarity search
- Portfolio project development
{{< /course-card >}}
```

- Course-card - variant 2

![](readme-assets/shortcode-course-card-2.png)

Example:
```
{{< course-card 
title="Why Start Today"
image="/icons/outline/rocket-white-light.svg" 
link="/course/day-0/">}}
- Seeing practical examples (e.g., hybrid search, sparse+dense vectors)
- Learning key deployment tactics (multi-node clusters, on-disk indexing, RBAC)
- Building a final portfolio-grade project to showcase
{{< /course-card >}}
```

Parameters for course card shortcode:
- `title` - required
- `isWideList` - optional, default "false"
- `image` - optional, default "/icons/outline/training-white.svg"
- `link` - optional, default null

<hr>

#### 🧩 Date

![](readme-assets/shortcode-date.png)

Example:
```
{{< date >}} Day 1 {{< /date >}}
```

Parameters for date shortcode:
- `image` - optional, default "/icons/outline/date-blue.svg"

<hr>

#### 🧩 Cards list

![](readme-assets/shortcode-cards-list.png)

Example:
```
{{< cards-list >}}
- icon: /courses/course-integrations/quotient.svg
  title: Quotient
  content: Qdrant is compatible with Cohere co.embed API.

- icon: /courses/course-integrations/superlinked.svg
  title: Superlinked
  content: Qdrant is compatible with Cohere co.embed API.

- icon: /courses/course-integrations/twelveLabs.svg
  title: TwelveLabs
  content: Qdrant is compatible with Cohere co.embed API.

- icon: /courses/course-integrations/aparavi.svg
  title: APARAVI
  content: Qdrant is compatible with Cohere co.embed API.
{{< /cards-list >}}
```

<hr>

#### 🧩 Accordion

![](readme-assets/shortcode-accordion.png)

Example:
```
{{< accordion >}}
- title: "Days 0: Setup, Orientation & “Hello Qdrant!”"
  content: |
    - Welcome & Course Orientation
    - Environment Setup
    - Mini “Hello Qdrant!” Demo
  
- title: "Day 1: Core Qdrant Data Model & Vector Search 101"
  content: Content

- title: "Days 2: Indexing & Vector Storage Architecture"
  content: Content
{{< /accordion >}}
```

<hr>

#### 🧩 Code Snippets Widget

![Code snippet widget with language tabs and a deployment type switcher set to Qdrant Server](readme-assets/shortcode-snippets.png)

This shortcode renders a code snippet as a set of language tabs, read from a snippet directory under `qdrant-landing/content/documentation/headless/snippets/`.

Write snippets as compilable source files (`python.py`, `rust.rs`, and so on) rather than hand-written Markdown. CI type-checks them against the Qdrant clients, and `automation/snippets/generate-md.py` generates the Markdown that the shortcode reads. Only HTTP and JSON snippets (`http.md`, `json.md`) are hand-written. For writing, testing, and generating snippets, see [automation/snippets/README.md](automation/snippets/README.md).

##### 📁 Directory Structure

A snippet directory holds one file per language, plus the generated Markdown:

```
create-collection/simple/
├── _description.md
├── generated/
│   ├── python.md
│   └── ...
├── http.md
├── python.py
└── ...
```

A snippet with [deployment variants](#-deployment-variants) has one subdirectory per deployment type instead. Each subdirectory has the same structure as a regular snippet directory, and `_description.md` stays at the top level:

```
query-points/hybrid-rrf/
├── _description.md
├── _server/
│   ├── generated/
│   ├── http.md
│   ├── python.py
│   └── ...
└── _edge/
    ├── generated/
    ├── python.py
    └── rust.rs
```

The shortcode reads the `.md` files in the snippet directory (or in each variant directory) and in its `generated/` subdirectory. It ignores files whose names start with `_`. Hugo doesn't render the `headless/` section as pages. Hand-written snippet files contain a single fenced code block and no front matter.

##### ▶️ Example Usage
``` hugo
{{< code-snippet path="/documentation/headless/snippets/create-collection/simple/" >}}
```

##### ⚙️ Parameters
- `path` (required): path to the snippet directory, relative to `content/`.
- `order` (optional): space-separated list of languages to show first, for example `order="python http go"`. Without it, the shortcode uses the `snippetsOrder` list from the nearest section `_index.md`, which for all snippets is `headless/snippets/_index.md`. Languages not in the list follow in alphabetical order.
- `block` (optional): name of a block defined with `@block-start` and `@block-end` in the source files. The shortcode then shows only that block.

##### 🖥️ Deployment Variants

A snippet can have a separate variant per deployment type, in the `_server/`, `_edge/`, and `_serverless/` subdirectories of the snippet directory. When a snippet has two or more variants, the widget shows a "Deployment type" switcher, with Qdrant Server as the default. Once any variant directory exists, the shortcode ignores the files at the top level of the snippet directory. See [Deployment variants](automation/snippets/README.md#deployment-variants-_server-_edge-_serverless) for details.

##### 📄 Markdown Output

In the Markdown version of a page (`index.md`), the shortcode shows only the first language, and the first variant if there are several. It links to a standalone page with all languages under `/documentation/snippets/`.

#### 🧩 Tabs

Tabs show alternative versions of the same content, for example one workflow done in the Cloud UI, with the CLI, and with the API. Each tab has a label of your choice.

Example:
```
{{< tabs >}}
{{< tab label="UI" >}}
1. Open **Clusters**.
2. Click **Create**.
{{< /tab >}}
{{< tab label="CLI" >}}
Run `qcloud cluster create`.
{{< /tab >}}
{{< /tabs >}}
```

- Choosing a tab also selects the tab with the same label in every other tab group on the page. Groups without that label don't change. The choice is remembered on other pages.
- Write the tab content as regular Markdown. `code-snippet` works inside a tab. Other shortcodes that output indented HTML don't yet: see how `code-snippet.html` de-indents its output.
- Leave a blank line after a shortcode inside a tab, or the text that follows renders as raw text.
- Use `{{< >}}`, not `{{% %}}`. Headings inside a tab don't appear in the page's table of contents.
- In the Markdown version of a page (`index.md`), each tab appears in order under its bold label. Tabs containing only `web-only` content are omitted.

## SEO

### Redirects

When a page moves, add its old URL to the page's `aliases`. In the Netlify build, `automation/alias-redirects.sh` turns each alias into a forced 301 in the published `_redirects`, at the `# @alias-redirects` line of `static/_redirects`. It also writes rules for the old Markdown URLs, `/old/index.md` and `/old.md`. Write a rule by hand for anything else, such as a moved section. The build stops when an alias is also a page URL.

### Structured data (Schema.org, JSON-LD)

Structured data is a standardized format for providing information about a page and classifying the page content. It is used by search engines to understand the content of the page and to display rich snippets in search results.

We use JSON-LD format for structured data. Data is stored in JSON files in the `/assets/schema` directory. If no specific schema is provided for a page, the default schema is used based on the page type as defined in the `qdrant-landing/themes/qdrant-2024/layouts/partials/common/seo_schema.html` file.

To add schema to a specific page, use the `seo_schema` or `seo_schema_json` parameter in the front matter of content markdown files (directory `content`).

To add JSON directly to the page, use the `seo_schema` parameter. The value should be a JSON object.

Example:

```yaml
seo_schema: {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Qdrant",
    "url": "https://qdrant.io",
    "logo": "https://qdrant.io/images/logo.png",
    "sameAs": [
      "https://www.linkedin.com/company/qdrant",
      "https://twitter.com/qdrant"
    ]
  }
```

To add a path to a JSON file with schema data, use the `seo_schema_json` parameter. This parameter should contain a list of paths to JSON files.
The path should be relative to the `qdrant-landing/assets` directory.

Example:

```yaml
seo_schema_json:
  - schema/schema-organization.json
  - schema/product-schema.json
```

Pages with docs breadcrumbs also get a `BreadcrumbList` built from the same trail as the visible breadcrumbs, in `themes/qdrant-2024/layouts/partials/documentation/breadcrumb-trail.html`. Change a trail there.

If you want to add a new schema, create a new JSON file in the `qdrant-landing/assets/schema` directory and add the path to the `seo_schema_json` parameter.

When use `seo_schema` and `seo_schema_json` together, `seo_schema` will be used additionally to `seo_schema_json` adding the second <script> tag with the `seo_schema` value.

Use `seo_schema_json` if you want to reuse the same schema for multiple pages to avoid duplication and make it easier to maintain.

[To Index](#index)
