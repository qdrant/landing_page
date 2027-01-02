// Regression checks for three behaviors of the marketing pages that once broke in Safari and Firefox:
// the customers directory's state in the URL, a search result's scroll to its passage, and the Pricing hero's note.
//
// They run against a served site, in Chromium, Firefox, and WebKit, at a desktop and a phone width:
//
//   hugo serve                                  # or serve a build, and set BASE_URL
//   npx playwright install chromium firefox webkit
//   npm run m26:test
//
// They do not run in CI.
import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium, firefox, webkit } from "playwright";

const BASE = (process.env.BASE_URL ?? "http://localhost:1313").replace(/\/$/, "");
const ENGINES = { chromium, firefox, webkit };
const WIDTHS = { desktop: 1440, phone: 390 };

// What the directory shows: the names of the visible cards in order, and its controls.
const directory = (page) =>
  page.evaluate(() => {
    const root = document.querySelector("qd-filterable-index");
    return {
      names: [...root.querySelectorAll("li[data-facets]")].filter((li) => !li.hidden).map((li) => li.dataset.name),
      facets: [...root.querySelectorAll("li[data-facets]")].filter((li) => !li.hidden).map((li) => JSON.parse(li.dataset.facets)),
      total: root.querySelectorAll("li[data-facets]").length,
      checked: [...root.querySelectorAll('input[type="checkbox"]:checked')].map((box) => `${box.name}=${box.value}`),
      count: root.querySelector("[data-count]").textContent,
      search: root.querySelector('input[type="search"]').value,
      sort: root.querySelector('input[type="radio"]:checked').value,
      query: window.location.search,
    };
  });

for (const [engine, browserType] of Object.entries(ENGINES)) {
  for (const [size, width] of Object.entries(WIDTHS)) {
    test(`${engine} ${size}`, async (t) => {
      const browser = await browserType.launch();
      const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
      // Local files only: third-party scripts make the load slow and add their own console errors.
      await context.route((url) => !url.href.startsWith(BASE), (route) => route.abort());
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      const open = async (path) => {
        await page.goto(BASE + path, { waitUntil: "load" });
      };
      const noOverflow = async () =>
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), false, "the page scrolls sideways");
      t.after(() => browser.close());

      await t.test("a shared link opens its filter and sort", async () => {
        await open("/customers/?industry=Healthcare&sort=name-asc");
        await page.waitForSelector("qd-filterable-index[data-enhanced]");
        const d = await directory(page);
        assert.deepEqual(d.checked, ["industry=Healthcare"]);
        assert.equal(d.sort, "name-asc");
        assert.ok(d.names.length > 0 && d.names.length < d.total, `${d.names.length} of ${d.total} stories show`);
        assert.equal(d.count, String(d.names.length));
        assert.ok(d.facets.every((f) => f.industry.includes("Healthcare")));
        assert.deepEqual(d.names, [...d.names].sort((a, b) => a.localeCompare(b)));
        await noOverflow();
      });

      await t.test("the old page's parameter names and comma lists still work", async () => {
        await open("/customers/?company_size=1-50,51-200&location=Europe&use_cases=RAG&q=ai&sort=company_size-asc");
        await page.waitForSelector("qd-filterable-index[data-enhanced]");
        const d = await directory(page);
        assert.deepEqual(d.checked.sort(), ["geography=Europe", "size=1-50", "size=51-200", "useCase=RAG"]);
        assert.equal(d.search, "ai");
        assert.equal(d.sort, "size-asc");
        // The 1-50 stories come before the 51-200 ones: the group's own order.
        const sizes = d.facets.map((f) => f.size[0]);
        assert.deepEqual(sizes, [...sizes].sort((a, b) => ["1-50", "51-200"].indexOf(a) - ["1-50", "51-200"].indexOf(b)));
        assert.ok(!d.query.includes("company_size") && d.query.includes("size=1-50"), d.query);
      });

      await t.test("a change updates the URL, and back and forward keep it", async () => {
        await open("/customers/");
        await page.waitForSelector("qd-filterable-index[data-enhanced]");
        assert.equal((await directory(page)).query, "");
        const sheet = page.locator("[data-sheet-open]");
        if (await sheet.isVisible()) await sheet.click();
        // Each group is folded until its heading is clicked.
        const group = page.locator('details:has(input[name="industry"])');
        if (!(await group.evaluate((el) => el.open))) await group.locator("> summary").click();
        await page.locator('label:has(input[name="industry"][value="Legal tech"])').click();
        // The sort: a menu in the toolbar from lg, radio buttons folded in the sheet below it.
        if (await page.locator("dialog[data-sheet][open]").count()) {
          await page.locator("[data-sort-group] > summary").click();
          await page.locator('label:has(input[type="radio"][value="name-desc"])').click();
        } else {
          await page.locator("[data-sort-open]").click();
          await page.locator('[data-sort-menu] [data-sort="name-desc"]').click();
        }
        if (await page.locator("dialog[data-sheet][open]").count()) await page.locator("[data-sheet-count]").click();
        await page.locator('qd-filterable-index input[type="search"]').fill("legal");
        let d = await directory(page);
        assert.equal(d.query, "?industry=Legal+tech&q=legal&sort=name-desc");
        assert.deepEqual(d.names, [...d.names].sort((a, b) => b.localeCompare(a)));
        const names = d.names;

        await page.reload({ waitUntil: "load" });
        await page.waitForSelector("qd-filterable-index[data-enhanced]");
        assert.deepEqual((await directory(page)).names, names, "after a reload");

        await page.goto(BASE + "/pricing/", { waitUntil: "load" });
        await page.goBack({ waitUntil: "load" });
        await page.waitForSelector("qd-filterable-index[data-enhanced]");
        d = await directory(page);
        assert.equal(d.query, "?industry=Legal+tech&q=legal&sort=name-desc", "after back");
        assert.deepEqual(d.names, names, "after back");
        await page.goBack({ waitUntil: "load" }).catch(() => {});
        await page.goForward({ waitUntil: "load" }).catch(() => {});

        await open("/customers/?industry=Legal+tech&sort=name-desc");
        await page.waitForSelector("qd-filterable-index[data-enhanced]");
        if (await sheet.isVisible()) {
          await sheet.click();
          await page.locator("[data-clear-sheet]").click();
        } else await page.locator("[data-clear]").first().click();
        d = await directory(page);
        // Clear resets the filters and the search; the sort is an order, not a filter, and stays.
        assert.equal(d.query, "?sort=name-desc");
        assert.equal(d.names.length, d.total);
      });

      // The passage as the search index names it: its path from <html> on the old design, then on this one.
      await open("/blog/qdrant-1.10.x/");
      const passages = {
        "an old path": "html > body > main > section:nth-of-type(1) > article > div:nth-of-type(3) > div:nth-of-type(2) > h3:nth-of-type(1)",
        "a new path": await page.evaluate(() => {
          const path = [];
          for (let el = document.querySelector(".prose > h3"); el.parentElement; el = el.parentElement) {
            const same = [...el.parentElement.children].filter((other) => other.tagName === el.tagName);
            path.unshift(el.tagName.toLowerCase() + (same.length > 1 ? `:nth-of-type(${same.indexOf(el) + 1})` : ""));
          }
          return ["html", ...path].join(" > ");
        }),
      };
      for (const [name, selector] of Object.entries(passages)) {
        await t.test(`a search result scrolls to its passage (${name})`, async () => {
          await open(`/blog/qdrant-1.10.x/?selector=${encodeURIComponent(btoa(selector))}&q=hybrid+search`);
          await page.waitForFunction(() => window.scrollY > 0);
          const at = await page.evaluate(() => {
            const hit = document.querySelector("[data-search-hit]");
            const bar = document.querySelector(".navbar")?.getBoundingClientRect();
            return {
              text: hit?.textContent.trim(),
              top: hit?.getBoundingClientRect().top,
              // The sticky bar's bottom edge, when it is over the page.
              bar: bar && bar.top <= 0 && bar.bottom > 0 ? bar.bottom : 0,
              height: window.innerHeight,
            };
          });
          assert.match(at.text ?? "", /Native Hybrid Search Support/);
          assert.ok(at.top >= at.bar && at.top < at.height / 2, `the passage is at ${at.top}px, the bar ends at ${at.bar}px`);
          await page.waitForFunction(() => !document.querySelector("[data-search-hit]"), null, { timeout: 5000 });
        });
      }

      await t.test("an article opens at its top without a passage, or with a broken one", async () => {
        for (const query of ["", "?q=hybrid+search", "?selector=%%%", `?selector=${btoa("h9 >")}`, `?selector=${btoa("html > body > nothing")}`]) {
          await open(`/blog/qdrant-1.10.x/${query}`);
          await page.waitForTimeout(300);
          assert.equal(await page.evaluate(() => window.scrollY), 0, query);
          assert.equal(await page.locator("[data-search-hit]").count(), 0, query);
        }
        await noOverflow();
      });

      await t.test("the Pricing hero's note is one line with room to spare", async () => {
        await open("/pricing/");
        const note = await page.evaluate(() => {
          const el = document.querySelector(".hero__note");
          const link = el.querySelector("a");
          return { lines: link.getClientRects().length, room: el.getBoundingClientRect().width - link.getBoundingClientRect().width };
        });
        assert.equal(note.lines, 1);
        assert.ok(note.room > 1, `the note is ${note.room}px wider than its link`);
        await noOverflow();
      });

      await t.test("no script errors", () => assert.deepEqual(errors, []));
    });
  }
}
