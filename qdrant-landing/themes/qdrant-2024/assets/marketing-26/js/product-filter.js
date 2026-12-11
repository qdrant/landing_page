/**
 * <qd-product-filter>: the changelog feed's and the roadmap's filters (the kit's FilterTabs, web/lib/product-filter.tsx,
 * and the state in web/sections/changelog.tsx and roadmap.tsx), over the items the server rendered
 * (partials/marketing-26/sections/changelog.html, roadmap.html).
 *
 * Without this script every item shows and the filter rows stay hidden. With it:
 *   - each row ([data-filter="<name>"], lib/filter-tabs.html) keeps one choice, the one pressed at first; an item
 *     ([data-item]) shows when its data-<name> matches every row's choice;
 *   - a group of items ([data-group]: a month, a stage) hides when none of its items show, and its count
 *     ([data-group-count]) follows; the empty text ([data-empty]) shows when nothing does;
 *   - each tab's count ([data-count]) is of the items its option keeps, within another row's choice when the row
 *     says so (data-counts-by);
 *   - with data-lead-node, the first item shown has the indigo node and the others the quiet one (the changelog);
 *   - a link to a group ([data-group-link="<the group's data-group>"]) hides with its group, and a list of them
 *     ([data-groups-nav], the changelog's months) hides when fewer than two groups show.
 * The tabs are buttons with aria-pressed, so the keyboard needs nothing more.
 */
class QdProductFilter extends HTMLElement {
  connectedCallback() {
    if (this.hasAttribute('data-enhanced')) return;
    this.rows = [...this.querySelectorAll('[data-filter]')];
    this.items = [...this.querySelectorAll('[data-item]')];
    this.groups = [...this.querySelectorAll('[data-group]')];
    this.empty = this.querySelector('[data-empty]');
    this.rows.forEach((row) => {
      row.hidden = false;
      row.addEventListener('click', (event) => {
        const tab = event.target.closest('button[data-value]');
        if (!tab || !row.contains(tab)) return;
        row.querySelectorAll('button[data-value]').forEach((b) => b.setAttribute('aria-pressed', String(b === tab)));
        this.update();
      });
    });
    this.setAttribute('data-enhanced', '');
    this.update();
  }

  choice(row) {
    return row.querySelector('button[aria-pressed="true"]')?.dataset.value;
  }

  update() {
    const chosen = Object.fromEntries(this.rows.map((row) => [row.dataset.filter, this.choice(row)]));
    const keeps = (item, name, value) => item.dataset[name] === value;

    let first = true;
    let shown = 0;
    this.items.forEach((item) => {
      const show = this.rows.every((row) => keeps(item, row.dataset.filter, chosen[row.dataset.filter]));
      item.hidden = !show;
      if (show) shown += 1;
      if (this.hasAttribute('data-lead-node')) {
        item.querySelector('.web-hex')?.classList.toggle('web-hex-quiet', !(show && first));
      }
      if (show) first = false;
    });
    let groupsShown = 0;
    this.groups.forEach((group) => {
      const count = group.querySelectorAll('[data-item]:not([hidden])').length;
      group.hidden = count === 0;
      if (count > 0) groupsShown += 1;
      const label = group.querySelector('[data-group-count]');
      if (label) label.textContent = String(count);
      const link = group.dataset.group && this.querySelector(`[data-group-link="${group.dataset.group}"]`);
      if (link) link.hidden = count === 0;
    });
    const nav = this.querySelector('[data-groups-nav]');
    if (nav) nav.hidden = groupsShown < 2;
    if (this.empty) this.empty.hidden = shown > 0;

    this.rows.forEach((row) => {
      const name = row.dataset.filter;
      // Only a row that's there: a page may leave the other row out (the changelog's year, with one year).
      const by = row.dataset.countsBy in chosen ? row.dataset.countsBy : undefined;
      row.querySelectorAll('button[data-value]').forEach((tab) => {
        const n = this.items.filter(
          (item) => keeps(item, name, tab.dataset.value) && (!by || keeps(item, by, chosen[by]))
        ).length;
        const count = tab.querySelector('[data-count]');
        if (count) count.textContent = String(n);
      });
    });
  }
}

if (!customElements.get('qd-product-filter')) {
  customElements.define('qd-product-filter', QdProductFilter);
}
