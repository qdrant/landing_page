/**
 * <qd-benchmark-chart>: the benchmark chart's metric and precision switches
 * (partials/marketing-26/sections/benchmark-chart.html). The server rendered one list of bars per dataset, metric, and
 * precision stop; this shows the list the switches pick, in every dataset's panel, and the footer line for the metric.
 * The dataset tabs are <qd-tabs> (js/tabs.js).
 *
 * Each dataset's panel has its own copy of the switches (radio buttons, so arrow keys come from the browser). A choice
 * in one is mirrored in the others, so switching datasets keeps the metric and the precision, as the kit's chart does.
 * Without this script the switches stay hidden and each dataset shows its first metric at the default precision.
 */
class QdBenchmarkChart extends HTMLElement {
  connectedCallback() {
    if (this.hasAttribute('data-enhanced')) return;
    this.addEventListener('change', (event) => {
      const input = event.target;
      if (!(input instanceof HTMLInputElement) || !input.dataset.switch) return;
      this.dataset[input.dataset.switch] = input.value;
      this.update();
    });
    this.querySelectorAll('[data-switches]').forEach((el) => {
      el.hidden = false;
    });
    this.update();
    this.setAttribute('data-enhanced', '');
  }

  update() {
    const { metric, precision } = this.dataset;
    this.querySelectorAll('input[data-switch]').forEach((input) => {
      input.checked = input.value === this.dataset[input.dataset.switch];
    });
    this.querySelectorAll('[data-bars]').forEach((list) => {
      list.hidden = !(list.dataset.metric === metric && list.dataset.precision === precision);
    });
    this.querySelectorAll('[data-reading]').forEach((line) => {
      line.hidden = line.dataset.metric !== metric;
    });
  }
}

if (!customElements.get('qd-benchmark-chart')) {
  customElements.define('qd-benchmark-chart', QdBenchmarkChart);
}
