# Editable Python in a tutorial island

Use this when changing one or two query settings teaches something readers can see in the result. Start with a working Python snippet. Give the island a `liveSnippet` path such as `tutorial-ecommerce-search/generated/filter/python.md`, relative to `content/documentation/headless/snippets/`. Markdown clients and readers without JavaScript get the same source.

The island shortcode includes a hidden editor with the site's syntax highlighting and copy button. The shortcode asset loader loads the editor only on pages with that marker. In the island's `mount(node, ctx)`, keep the editor when building the layout.

```js
const editor = node.querySelector('qdrant-live-code');
node.replaceChildren(editor, results);
editor.configure({
  radius: { label: 'Pickup radius in meters', min: 2000, max: 20000 },
  stock: { label: 'Require stock', optional: true },
}, render);
```

Fields can target assignments or keyword arguments on their own lines, such as `radius=15_000,`. For a list item on its own line, `optional: true` adds a checkbox. Unchecking it removes the entire line from the Python source and the clipboard. Defaults and Reset come from the snippet. Use `decimals: 2` for fractional weights. For a constructor menu, use `options: { GaussDecayExpression: 'gauss_decay', ExpDecayExpression: 'exp_decay' }` and `linked: true` to update the matching keyword too. See the e-commerce score lab.

`render(values)` runs once at setup and after valid changes. Compute the preview in JavaScript and update any paired sliders there. Call `editor.set({ radius: 5000 })` from slider or preset events. Keep external values within the field limits.

The browser never executes Python. Edit source previews changes to the declared settings. Other changes pause the preview and remain available to copy for local execution. For compact layouts, hide noneditable lines with island-scoped CSS targeting `.chroma .line:not(.live-code__setting)`. Keep the full snippet in the DOM for copying.
