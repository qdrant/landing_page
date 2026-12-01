/**
 * <qd-console-app>: the Cloud Console port's controls (partials/marketing-26/visuals/console-app.html), as the kit's
 * product library has them (product/console/create-cluster.tsx, metrics.tsx, design-system select on Base UI).
 * - Selects: a combobox trigger and its listbox. Opens on click, Enter, Space, or the arrows; focus moves to the
 *   chosen option; arrows, Home, End, and typing a letter move; Enter or Space chooses; Escape and Tab close.
 * - Create cluster: the form's state with the kit's rules (fit, set), written back into the screen through its
 *   data-cc-* hooks, and the summary drawn again; radio groups move with the arrows (one tab stop each); the form
 *   opens scrolled to Cluster Settings.
 * - Metrics: the banner closes; each chart reads every series at the pointer, or at the arrows once focused; a
 *   legend item hides or shows its series.
 * - Hybrid Cloud environment (product/console/hybrid.tsx, clusters.tsx): Copy ID copies the environment's ID; the
 *   cluster list filters by name and by the Provider and Status selects, shows "No clusters match." when none is
 *   left, and switches between the table and the cards (a toggle group: one tab stop, the arrows move focus).
 * - The cluster list on a card (ClusterPickCard): the row under the pointer lifts, and the default one when the
 *   pointer leaves; the rows are one tab stop, focus lifts a row, and the arrows, Home and End move the lift.
 * - Reports the height its screen needs (`qd-hug`) to the browser window around it.
 */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEK_START = Date.UTC(2026, 10, 23, 17, 56);
const SVG = 'http://www.w3.org/2000/svg';
const CHART = { W: 1000, L: 84, R: 84, T: 10, ph: 146 };

const gib = (n) => (n >= 1024 ? `${+(n / 1024).toFixed(1)} TiB` : `${n} GiB`);
const baseVcpu = (ram) => (ram <= 2 ? 0.5 : Math.max(1, ram / 8));
const escape = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function valueAt(points, x) {
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    if (x <= x1) return x1 === x0 ? y1 : y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
  }
  return points[points.length - 1][1];
}

function momentAt(x) {
  const d = new Date(WEEK_START + x * 7 * 24 * 3600 * 1000);
  const h = d.getUTCHours();
  const m = String(d.getUTCMinutes()).padStart(2, '0');
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} 26 ${h % 12 || 12}:${m} ${h < 12 ? 'AM' : 'PM'}`;
}

class QdConsoleApp extends HTMLElement {
  connectedCallback() {
    this.addEventListener('click', (e) => this.onClick(e));
    this.addEventListener('keydown', (e) => this.onKeydown(e));
    this.onOutside = (e) => {
      if (this.openSelect && !this.openSelect.contains(e.target)) this.closeSelect(false);
    };
    document.addEventListener('pointerdown', this.onOutside);

    for (const search of this.querySelectorAll('[data-cc-search]')) {
      search.addEventListener('input', () => this.filterClusters(search.closest('[data-cc-browser]')));
    }
    for (const pick of this.querySelectorAll('[data-cc-pick]')) this.setUpPick(pick);

    const rules = this.querySelector('[data-cc-rules]');
    if (rules) this.setUpForm(JSON.parse(rules.textContent));
    for (const chart of this.querySelectorAll('[data-cc-chart]')) this.setUpChart(chart);

    this.observer = new ResizeObserver(() => {
      this.scrollToSettings();
      this.hug();
    });
    this.observer.observe(this);
    const content = this.querySelector('[data-screen]');
    if (content) this.observer.observe(content);
    // Focus can scroll the form (a field above Cluster Settings); the window follows the screen's new end.
    this.querySelector('[data-cc-scroll]')?.addEventListener('scroll', () => this.hug(), { passive: true });
    this.scrollToSettings();
    this.hug();
  }

  disconnectedCallback() {
    this.observer?.disconnect();
    document.removeEventListener('pointerdown', this.onOutside);
  }

  hug() {
    const content = this.querySelector('[data-screen]');
    if (!content) return;
    const scroll = this.querySelector('[data-cc-scroll]');
    const bar = this.querySelector('.console-app__topbar');
    const height = scroll
      ? (bar?.offsetHeight ?? 0) + content.offsetHeight - scroll.scrollTop
      : content.offsetHeight;
    this.dispatchEvent(new CustomEvent('qd-hug', { bubbles: true, detail: { height } }));
  }

  // The kit's placement opens the form at Cluster Settings, 24px under the top of the screen.
  scrollToSettings() {
    const scroll = this.querySelector('[data-cc-scroll]');
    const anchor = scroll?.querySelector('[data-anchor="settings"]');
    if (!anchor || this.scrolled) return;
    if (!anchor.offsetHeight) return;
    let top = 0;
    for (let el = anchor; el && el !== scroll; el = el.offsetParent) top += el.offsetTop;
    scroll.scrollTop = Math.max(0, top - 24);
    this.scrolled = true;
  }

  onClick(e) {
    const t = e.target;
    const trigger = t.closest('.console-app__select-trigger');
    if (trigger) {
      const select = trigger.parentElement;
      if (this.openSelect === select) this.closeSelect(true);
      else this.showSelect(select);
      return;
    }
    const option = t.closest('[role="option"]');
    if (option) {
      this.choose(option);
      return;
    }
    if (t.closest('[data-cc-close]')) {
      const banner = t.closest('[data-cc-banner]');
      const next = this.querySelector('[data-cc-resources] .console-app__select-trigger');
      banner?.remove();
      next?.focus({ preventScroll: true });
      this.hug();
      return;
    }
    const copy = t.closest('[data-cc-copy]');
    if (copy) {
      navigator.clipboard?.writeText(copy.dataset.ccCopy).catch(() => {});
      return;
    }
    const view = t.closest('[data-cc-view]');
    if (view) {
      this.setView(view);
      return;
    }
    const legend = t.closest('[data-cc-legend]');
    if (legend) {
      this.toggleSeries(legend);
      return;
    }
    if (!this.form) return;
    const radio = t.closest('[data-cc-radio]');
    if (radio) {
      if (radio.getAttribute('aria-disabled') !== 'true') this.set({ [radio.dataset.ccRadio]: radio.dataset.value });
      return;
    }
    const press = t.closest('[data-cc-press]');
    if (press) {
      this.set({ [press.dataset.ccPress]: press.dataset.value });
      return;
    }
    const sw = t.closest('[data-cc-switch]');
    if (sw) this.set({ [sw.dataset.ccSwitch]: !this.s[sw.dataset.ccSwitch] });
  }

  onKeydown(e) {
    const t = e.target;
    if (t.matches('.console-app__select-trigger')) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault();
        this.showSelect(t.parentElement);
      }
      return;
    }
    if (t.matches('[role="option"]')) {
      this.onOptionKey(e, t);
      return;
    }
    if (t.matches('[role="radio"]')) {
      this.onRadioKey(e, t);
      return;
    }
    if (t.matches('[data-cc-view]')) {
      this.onViewKey(e, t);
      return;
    }
    if (t.matches('[data-cc-pick-row]')) {
      this.onPickKey(e, t);
      return;
    }
    if (t.matches('[data-cc-target]')) this.onChartKey(e, t);
  }

  // Selects.
  showSelect(select) {
    if (this.openSelect && this.openSelect !== select) this.closeSelect(false);
    const trigger = select.querySelector('.console-app__select-trigger');
    const popup = select.querySelector('[role="listbox"]');
    popup.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    this.openSelect = select;
    const chosen = popup.querySelector('[aria-selected="true"]') ?? popup.querySelector('[role="option"]');
    chosen?.focus({ preventScroll: true });
  }

  closeSelect(focus) {
    const select = this.openSelect;
    if (!select) return;
    select.querySelector('[role="listbox"]').hidden = true;
    const trigger = select.querySelector('.console-app__select-trigger');
    trigger.setAttribute('aria-expanded', 'false');
    this.openSelect = undefined;
    if (focus) trigger.focus({ preventScroll: true });
  }

  choose(option) {
    const select = option.closest('.console-app__select');
    for (const o of select.querySelectorAll('[role="option"]')) o.setAttribute('aria-selected', String(o === option));
    select.dataset.value = option.dataset.value;
    select.querySelector('.console-app__select-value').textContent = option.textContent.trim();
    this.closeSelect(true);
    const name = select.dataset.ccSelect;
    if (name && this.form) this.set({ [name]: option.dataset.value });
    const browser = select.closest('[data-cc-browser]');
    if (browser) this.filterClusters(browser);
  }

  onOptionKey(e, option) {
    const options = [...option.parentElement.querySelectorAll('[role="option"]')];
    const i = options.indexOf(option);
    let next;
    if (e.key === 'ArrowDown') next = options[Math.min(options.length - 1, i + 1)];
    else if (e.key === 'ArrowUp') next = options[Math.max(0, i - 1)];
    else if (e.key === 'Home') next = options[0];
    else if (e.key === 'End') next = options[options.length - 1];
    else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      this.choose(option);
      return;
    } else if (e.key === 'Escape') {
      e.preventDefault();
      this.closeSelect(true);
      return;
    } else if (e.key === 'Tab') {
      e.preventDefault();
      this.closeSelect(true);
      return;
    } else if (e.key.length === 1) {
      const key = e.key.toLowerCase();
      next = [...options.slice(i + 1), ...options.slice(0, i + 1)].find((o) =>
        o.textContent.trim().toLowerCase().startsWith(key),
      );
    }
    if (next) {
      e.preventDefault();
      next.focus({ preventScroll: true });
    }
  }

  // A radio group: one tab stop, on the checked radio; the arrows move and check, skipping disabled ones.
  onRadioKey(e, radio) {
    const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    if (!(e.key in keys) && e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    if (!(e.key in keys)) {
      radio.click();
      return;
    }
    const group = radio.closest('[role="radiogroup"]');
    const radios = [...group.querySelectorAll('[role="radio"]')].filter(
      (r) => !r.hidden && r.getAttribute('aria-disabled') !== 'true',
    );
    const i = radios.indexOf(radio);
    const next = radios[(i + keys[e.key] + radios.length) % radios.length];
    if (!next) return;
    next.click();
    next.focus({ preventScroll: true });
  }

  rovingTabindex() {
    for (const group of this.querySelectorAll('[role="radiogroup"]')) {
      const radios = [...group.querySelectorAll('[role="radio"]')];
      const checked = radios.find((r) => r.getAttribute('aria-checked') === 'true' && !r.hidden) ?? radios[0];
      for (const r of radios) r.tabIndex = r === checked ? 0 : -1;
    }
  }

  // Create cluster.
  setUpForm(rules) {
    this.form = rules;
    this.s = { ...rules.start, ram: Number(rules.start.ram), disk: Number(rules.start.disk) };
    this.s = this.fit(this.s);
    for (const input of this.querySelectorAll('[data-cc-input]')) {
      input.addEventListener('input', () => this.set({ [input.dataset.ccInput]: input.value }, input));
    }
    for (const slider of this.querySelectorAll('[data-cc-slider]')) {
      slider.addEventListener('input', () => {
        const name = slider.dataset.ccSlider;
        this.set({ [name]: this.steps(name)[Number(slider.value)] }, slider);
      });
    }
    for (const input of this.querySelectorAll('[data-cc-number]')) {
      input.addEventListener('input', () => {
        const name = input.dataset.ccNumber;
        const steps = this.steps(name);
        const n = Number(input.value.replace(/\D/g, '')) || 0;
        this.set({ [name]: steps.find((step) => step >= n) ?? steps[steps.length - 1] }, input);
      });
      input.addEventListener('blur', () => {
        input.value = String(this.s[input.dataset.ccNumber]);
      });
    }
    this.render();
  }

  diskSteps(ram) {
    const steps = [];
    for (let n = ram * 4; n < this.form.diskMaxGib; n *= 2) steps.push(n);
    return [...steps, this.form.diskMaxGib];
  }

  steps(name) {
    return name === 'ram' ? this.form.ramSteps[this.s.provider] : this.diskSteps(this.s.ram);
  }

  fit(s) {
    const { ramSteps, vcpuOptions, diskMaxGib } = this.form;
    const steps = ramSteps[s.provider];
    const ram = steps.includes(s.ram) ? s.ram : steps[0];
    const vcpu =
      (s.vcpu === 'gpu' && (s.provider !== 'aws' || ram < vcpuOptions.gpuFrom)) ||
      (s.vcpu === 'more' && ram < vcpuOptions.moreFrom)
        ? 'base'
        : s.vcpu;
    const want = Math.max(s.disk, ram * 4);
    const disk = this.diskSteps(ram).find((step) => step >= want) ?? diskMaxGib;
    return { ...s, ram, vcpu, disk };
  }

  set(patch, from) {
    const next = { ...this.s, ...patch };
    if ('provider' in patch && patch.provider !== this.s.provider) {
      next.region = patch.provider === 'hybrid' ? this.form.hybridEnvironment : this.form.firstRegions[patch.provider];
    }
    // A Free Cluster can't run on Hybrid Cloud: back to the first provider.
    if (next.plan === 'free' && next.provider === 'hybrid') {
      next.provider = 'aws';
      next.region = this.form.firstRegions.aws;
    }
    this.s = this.fit(next);
    this.render(from);
  }

  render(from) {
    const s = this.s;
    const { vcpuOptions, plans, createTitles } = this.form;
    const base = baseVcpu(s.ram);
    const aws = s.provider === 'aws';
    const hybrid = s.provider === 'hybrid';
    const more = s.ram >= vcpuOptions.moreFrom;
    const gpu = s.ram >= vcpuOptions.gpuFrom;
    const plan = plans.find((p) => p.value === s.plan);
    const flags = {
      'plan-free': s.plan === 'free',
      'plan-dedicated': s.plan === 'dedicated',
      'plan-serverless': s.plan === 'serverless',
      space: s.plan === 'serverless',
      cluster: s.plan !== 'serverless',
      dedicated: s.plan === 'dedicated',
      notFree: s.plan !== 'free',
      aws,
      hybrid,
      notHybrid: !hybrid,
      'provider-aws': aws,
      'provider-google-cloud': s.provider === 'google-cloud',
      'provider-azure': s.provider === 'azure',
      moreLocked: !more,
      moreOpen: more,
      gpuLocked: !gpu,
      gpuOpen: gpu,
    };
    const vcpuLabel = aws ? 'vCPU & GPU per Node' : 'vCPU per Node';
    const texts = {
      title: createTitles[s.plan],
      detailsTitle: s.plan === 'serverless' ? 'Space Details' : 'Cluster Details',
      regionTitle: hybrid ? 'Hybrid Cloud Environment' : 'Region',
      ha: s.ha ? 'On' : 'Off',
      vcpuLabel,
      vcpuBase: `${base} vCPU`,
      vcpuMore: more ? `${base * 2} vCPU` : 'More vCPU',
      vcpuMoreText: more ? vcpuOptions.more : vcpuOptions.base,
      vcpuGpu: gpu ? `${base * 2} vCPU + GPU` : 'More vCPU + GPU',
      summaryTitle: s.plan === 'dedicated' && hybrid ? 'Hybrid Cluster' : plan.title,
      createLabel: s.plan === 'serverless' ? 'Create Space' : 'Create Cluster',
    };

    for (const el of this.querySelectorAll('[data-cc-if]')) el.hidden = !flags[el.dataset.ccIf];
    for (const el of this.querySelectorAll('[data-cc-text]')) el.textContent = texts[el.dataset.ccText];
    for (const el of this.querySelectorAll('[data-cc-label]')) el.setAttribute('aria-label', texts[el.dataset.ccLabel]);
    for (const el of this.querySelectorAll('[data-cc-disabled]')) {
      if (flags[el.dataset.ccDisabled]) el.setAttribute('aria-disabled', 'true');
      else el.removeAttribute('aria-disabled');
    }
    for (const el of this.querySelectorAll('[data-cc-radio]')) {
      el.setAttribute('aria-checked', String(s[el.dataset.ccRadio] === el.dataset.value));
    }
    for (const el of this.querySelectorAll('[data-cc-press]')) {
      el.setAttribute('aria-pressed', String(s[el.dataset.ccPress] === el.dataset.value));
    }
    for (const el of this.querySelectorAll('[data-cc-switch]')) {
      el.setAttribute('aria-checked', String(Boolean(s[el.dataset.ccSwitch])));
    }
    for (const el of this.querySelectorAll('[data-cc-input]')) {
      if (el !== from) el.value = s[el.dataset.ccInput];
    }
    for (const el of this.querySelectorAll('[data-cc-slider]')) {
      const name = el.dataset.ccSlider;
      const steps = this.steps(name);
      const index = Math.max(0, steps.indexOf(s[name]));
      el.max = String(steps.length - 1);
      el.value = String(index);
      el.setAttribute('aria-valuetext', gib(s[name]));
      el.style.setProperty('--console-slider-fill', `${(index / Math.max(1, steps.length - 1)) * 100}%`);
      const marks = this.querySelector(`[data-cc-marks="${name}"]`);
      const shown = name === 'ram' ? steps : [steps[0], this.form.diskMaxGib];
      marks.innerHTML = shown
        .map((m) => `<span${m === s[name] ? ' data-current' : ''}>${gib(m)}</span>`)
        .join('');
    }
    for (const el of this.querySelectorAll('[data-cc-number]')) {
      if (el !== from) el.value = String(s[el.dataset.ccNumber]);
    }
    const create = this.querySelector('[data-cc-create]');
    if (create) create.disabled = !s.name.trim();

    this.renderSummary(base);
    this.rovingTabindex();
    this.hug();
  }

  renderSummary(base) {
    const dl = this.querySelector('[data-cc-summary]');
    if (!dl) return;
    const s = this.s;
    const { logos, freeCluster, serverlessRegions } = this.form;
    const logo = (p) =>
      p === 'aws'
        ? `<img class="console-app__logo" data-on="dark" src="${logos.aws}" alt="" width="24" height="24"><img class="console-app__logo" data-on="light" src="${logos['aws-on-light']}" alt="" width="24" height="24">`
        : `<img class="console-app__logo" src="${logos[p]}" alt="" width="24" height="24">`;
    const region = ['Region', `<span class="console-app__summary-region">${logo(s.provider)}${escape(s.region)}</span>`];
    const vcpu =
      s.vcpu === 'base' ? `${base} vCPU` : s.vcpu === 'more' ? `${base * 2} vCPU` : `${base * 2} vCPU + GPU`;
    const rows =
      s.plan === 'serverless'
        ? [['Region', escape(serverlessRegions.find((r) => r.code === s.space)?.label ?? '')]]
        : s.plan === 'free'
          ? [
              region,
              ['Nodes', '1'],
              ['High Availability', 'No'],
              ['RAM', gib(freeCluster.ram)],
              ['vCPUs', `${freeCluster.vcpu} vCPU`],
              ['Disk Space', gib(freeCluster.disk)],
            ]
          : [
              ...(s.provider === 'hybrid' ? [] : [region]),
              ['Nodes', escape(s.nodes)],
              ['High Availability', s.ha ? 'Yes' : 'No'],
              ['RAM', gib(s.ram)],
              ['vCPUs', vcpu],
              [s.provider === 'aws' ? `Disk Space (${escape(s.tier)})` : 'Disk Space', gib(s.disk)],
            ];
    const html = rows.map(([dt, dd]) => `<div><dt>${dt}</dt><dd>${dd}</dd></div>`).join('');
    if (dl.innerHTML !== html) dl.innerHTML = html;
  }

  // A cluster list: the search and the Provider and Status filters, in both views.
  filterClusters(browser) {
    const query = browser.querySelector('[data-cc-search]').value.trim().toLowerCase();
    const filter = (name) => browser.querySelector(`[data-cc-filter="${name}"] .console-app__select`)?.dataset.value ?? 'any';
    const provider = filter('provider');
    const status = filter('status');
    let shown = 0;
    for (const el of browser.querySelectorAll('[data-cc-cluster]')) {
      const on =
        el.dataset.name.includes(query) &&
        (provider === 'any' || el.dataset.provider === provider) &&
        (status === 'any' || el.dataset.status === status);
      el.hidden = !on;
      if (on && el.matches('tr')) shown += 1;
    }
    browser.querySelector('[data-cc-empty]').hidden = shown > 0;
    this.hug();
  }

  // The grid or list switch: pressing the other view shows it; pressing the shown one keeps it (Base UI's group).
  setView(button) {
    const group = button.closest('[role="group"]');
    const browser = button.closest('[data-cc-browser]');
    for (const b of group.querySelectorAll('[data-cc-view]')) {
      const on = b === button;
      b.setAttribute('aria-pressed', String(on));
      b.tabIndex = on ? 0 : -1;
    }
    for (const panel of browser.querySelectorAll('[data-cc-view-panel]')) {
      panel.hidden = panel.dataset.ccViewPanel !== button.dataset.ccView;
    }
    this.hug();
  }

  onViewKey(e, button) {
    const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    const buttons = [...button.closest('[role="group"]').querySelectorAll('[data-cc-view]')];
    const i = buttons.indexOf(button);
    let next;
    if (e.key in keys) next = buttons[(i + keys[e.key] + buttons.length) % buttons.length];
    else if (e.key === 'Home') next = buttons[0];
    else if (e.key === 'End') next = buttons[buttons.length - 1];
    if (!next) return;
    e.preventDefault();
    for (const b of buttons) b.tabIndex = b === next ? 0 : -1;
    next.focus({ preventScroll: true });
  }

  // The cluster list on a card: one lifted row.
  setUpPick(pick) {
    const rows = () => [...pick.querySelectorAll('[data-cc-pick-row]')];
    const fallback = pick.dataset.ccPick;
    pick.lift = (name) => {
      for (const row of rows()) {
        const on = row.dataset.ccPickRow === name;
        row.toggleAttribute('data-lifted', on);
        row.tabIndex = on ? 0 : -1;
      }
    };
    pick.addEventListener('mouseover', (e) => {
      const row = e.target.closest('[data-cc-pick-row]');
      if (row && !row.hasAttribute('data-lifted')) pick.lift(row.dataset.ccPickRow);
    });
    pick.addEventListener('mouseleave', () => {
      if (!pick.contains(document.activeElement)) pick.lift(fallback);
    });
    pick.addEventListener('focusin', (e) => {
      const row = e.target.closest('[data-cc-pick-row]');
      if (row) pick.lift(row.dataset.ccPickRow);
    });
    pick.addEventListener('focusout', (e) => {
      if (!pick.contains(e.relatedTarget) && !pick.matches(':hover')) pick.lift(fallback);
    });
  }

  onPickKey(e, row) {
    const rows = [...row.parentElement.querySelectorAll('[data-cc-pick-row]')];
    const i = rows.indexOf(row);
    const next = {
      ArrowDown: rows[Math.min(rows.length - 1, i + 1)],
      ArrowUp: rows[Math.max(0, i - 1)],
      Home: rows[0],
      End: rows[rows.length - 1],
    }[e.key];
    if (!next) return;
    e.preventDefault();
    next.focus({ preventScroll: true });
  }

  // Metrics.
  setUpChart(chart) {

    const target = chart.querySelector('[data-cc-target]');
    const hover = chart.querySelector('[data-cc-hover]');
    const cursor = hover.querySelector('line');
    const tip = chart.querySelector('[data-cc-tooltip]');
    const max = Number(chart.dataset.max);
    const unit = chart.dataset.unit;
    const series = [...chart.querySelectorAll('[data-series]')].map((g) => {
      const dot = document.createElementNS(SVG, 'circle');
      dot.setAttribute('r', '4');
      dot.setAttribute('class', 'console-app__chart-dot');
      dot.dataset.tone = g.dataset.tone;
      hover.append(dot);
      return { g, dot, name: g.dataset.series, tone: g.dataset.tone, points: JSON.parse(g.dataset.points) };
    });
    target.setAttribute('tabindex', '0');
    target.setAttribute('focusable', 'true');
    target.setAttribute('aria-label', 'Read the values: left and right arrows move through the week');
    const x = (v) => CHART.L + v * (CHART.W - CHART.L - CHART.R);
    const y = (v) => CHART.T + CHART.ph - (v / max) * CHART.ph;

    chart.show = (at) => {
      chart.at = at;
      if (at === null) {
        hover.setAttribute('hidden', '');
        tip.hidden = true;
        return;
      }
      const shown = series.filter((s) => !s.g.hasAttribute('hidden'));
      const px = x(at);
      cursor.setAttribute('x1', String(px));
      cursor.setAttribute('x2', String(px));
      for (const s of series) {
        const on = !s.g.hasAttribute('hidden');
        s.dot.toggleAttribute('hidden', !on);
        if (on) {
          s.dot.setAttribute('cx', String(px));
          s.dot.setAttribute('cy', String(y(valueAt(s.points, at))));
        }
      }
      hover.removeAttribute('hidden');
      tip.innerHTML =
        `<span class="console-app__muted">${momentAt(at)}</span>` +
        shown
          .map(
            (s) =>
              `<span class="console-app__chart-row"><span class="console-app__legend-dot" data-tone="${s.tone}" aria-hidden="true"></span>${escape(s.name)}<span class="console-app__chart-value">${valueAt(s.points, at).toFixed(2)}${escape(unit)}</span></span>`,
          )
          .join('');
      tip.style.left = `${(px / CHART.W) * 100}%`;
      tip.style.transform = at > 0.6 ? 'translateX(calc(-100% - 12px))' : 'translateX(12px)';
      tip.hidden = false;
    };
    target.addEventListener('pointermove', (e) => {
      const rect = target.getBoundingClientRect();
      chart.show(Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)));
    });
    target.addEventListener('pointerleave', () => {
      if (document.activeElement !== target) chart.show(null);
    });
    target.addEventListener('focus', () => chart.show(chart.at ?? 0.5));
    target.addEventListener('blur', () => chart.show(null));
  }

  onChartKey(e, target) {
    const chart = target.closest('[data-cc-chart]');
    const steps = { ArrowRight: 1 / 56, ArrowLeft: -1 / 56, Home: -1, End: 1 };
    if (e.key === 'Escape') {
      chart.show(null);
      return;
    }
    if (!(e.key in steps)) return;
    e.preventDefault();
    chart.show(Math.min(1, Math.max(0, (chart.at ?? 0.5) + steps[e.key])));
  }

  toggleSeries(button) {
    const on = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(on));
    const chart = button.closest('[data-cc-chart]');
    const g = chart.querySelector(`[data-series="${CSS.escape(button.dataset.ccLegend)}"]`);
    g?.toggleAttribute('hidden', !on);
    if (chart.at !== undefined && chart.at !== null) chart.show(chart.at);
  }
}

if (!customElements.get('qd-console-app')) {
  customElements.define('qd-console-app', QdConsoleApp);
}
