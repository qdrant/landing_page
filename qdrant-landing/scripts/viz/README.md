# Chart typography options

Existing chart specs retain their current output. No theme, palette, or default style changes are needed.

For `grouped-columns` only, `readableType: true` opts into 1.8× the existing type roles, wrapped headings, a stacked legend, and more heading space. Set `height` to at least 480 and `legendRoom` to at least `34 × number of series + 18`. The generator rejects insufficient reserved space. This layout preset does not guarantee a minimum rendered font size. Inspect the actual article column.

Optional `width` is an integer of at least 320. The generator and HTML shortcode use the same width. Omitting it preserves the shared width. Optional positive-integer `legendRoom` replaces the default bottom reservation. Keep these geometry options at the top level because all views share one outer SVG. `readableType` belongs at the top level too.

See `assets/viz/fixtures/readable.json` for a synthetic example and `content/blog/viz-typography-fixture.md` for its draft embed. CSV values, chart colors, view switching, and Markdown tables follow the existing pipeline. Inline chart assets use generated SVG fragments.

Run `npm run viz:charts` and `npm run viz:test`. Regenerate twice and compare hashes. Existing non-opted-in chart SVGs should be unchanged. Inspect all views and themes for long-heading or legend collisions. These options apply to generated charts. They do not apply to interactive islands, static diagrams, or other chart kinds' large-type layout.

## Independent sizing and legends

Grouped-column and faceted-line charts can use `textScale` (a number from 0.75 to 2.5) and `legendLayout` (`auto`, `row`, or `stacked`) independently. `auto` uses one row when the complete labels fit. Otherwise, it stacks and wraps them. An explicit `row` fails generation if it would clip. Other chart kinds reject these settings instead of silently ignoring them. Islands retain their own layout and typography.

```json
{
  "textScale": 1.4,
  "legendLayout": "auto",
  "width": 800,
  "height": 400
}
```

These fields extend a normal chart spec. Text scale multiplies the existing named type roles. It defaults to 1, although `readableType: true` still supplies 1.8 when no explicit scale is set. An explicit scale overrides that legacy preset's scale. Either new field opts into calculated heading and legend spacing. The tallest heading across all views reserves one consistent plot area. The generated SVG stores the calculated legend space for Hugo to consume. `height` includes the heading and plot, excluding the automatically reserved legend. Leave `legendRoom` out unless you need extra whitespace. A value smaller than the required space is rejected. At least 140 SVG units must remain for the plot. Overlong axis labels fail generation with a sizing hint. Alternate views must share the same data source, chart kind, and series field. Regenerate after changing any layout option. Existing specs without either new field remain byte-identical, including the original `readableType` preset.

These dimensions use SVG units. Inspect actual article widths and all views. Blog chart chrome and tooltips follow the blog's light-only surface. Theme-aware pages retain their explicit or system theme behavior. Series colors and values do not change with either policy.

## Mobile layouts

A chart wider than 720 units must declare its mobile behavior. Generation fails when the field is missing.

Use `"mobile": "scroll"` when shrinking the composition would make it hard to read. The desktop SVG keeps its width and the phone column scrolls horizontally.

Use a mobile override object when the full chart should fit in the phone column:

```json
{
  "width": 960,
  "mobile": {
    "width": 640,
    "textScale": 1.6,
    "legendLayout": "auto"
  }
}
```

The generator writes the normal `<id>.svg` and a separate `<id>.mobile.svg`. The shortcode switches between them at the mobile breakpoint. Both files contain the same data and views. Mobile overrides can change presentation fields such as width, height, headings, labels, and legend layout. They cannot change `kind`, `data`, `views`, `series`, `group`, or `facet`.

`mobile.width` must be an integer from 320 to 720. `textScale` and `legendLayout` work for grouped columns and faceted lines. Regenerate one chart with `npm run viz:charts -- <id>`, then inspect every view in the article column.

## Stacked columns

`grouped-columns` charts can opt into `"stacked": true`. Each group then draws one bar, and the series stack bottom to top in CSV order instead of sitting side by side. `yMax` is required and must be at least the largest stack, otherwise generation fails rather than cutting off the top segment. Legend, hover rows, views, `textScale`, and `legendLayout` behave as for side-by-side columns.

| Top-level spec field | Supported use |
| --- | --- |
| `stacked` | Set to `true`. Supported only for `grouped-columns` |
| `stackTotals` | Set to `true` to print each stack's sum above the bar. Requires `stacked`. A view can set it to `false` |
| `totalUnit` | Text appended to the total, such as `" h"` |
| `totalDecimals` | Decimal places for the total, default 1 |

See `assets/viz/fixtures/stacked.json` for an illustrative example and `test/viz/stacked.test.mjs` for the checks. Charts without `stacked` are unchanged.
