/**
 * <qd-pricing-calculator>: the sizing calculator's estimate, live (partials/marketing-26/sections/pricing-calculator.html).
 *
 * The server renders the form and the estimate for the starting values, so the page reads the same before this runs.
 * The script recomputes the estimate on every input, writes it into the elements marked data-out, and, after the
 * reader pauses, puts a one-line summary in the section's polite live region, so a screen reader hears the new
 * estimate once rather than every figure as it changes.
 *
 * estimate() is the kit's (web/sections/pricing-calculator.tsx), ported line for line: that file can't be imported as
 * it is, since it brings in the design system's React components. Keep it, and its copy in
 * partials/marketing-26/lib/pricing-calculator-estimate.html, in step with the kit on a bump.
 */

// Bytes per dimension by datatype, from Qdrant's capacity planning guide (float32 is the default).
const datatypes = { float32: 4, float16: 2, uint8: 1 };
// Bytes per dimension of the quantized copy. Scalar cuts RAM by 4x (Cloud FAQ, 1 byte per dimension); 4-bit
// TurboQuant is 0.5 bytes per dimension (the guide's example).
const quantizations = { off: 0, scalar: 1, turbo4: 0.5 };

const GB = 1024 ** 3;

// The capacity planning guide's formulas (qdrant.tech/documentation/capacity-planning/), for one dense vector per
// point and the default HNSW m = 16, leaving payloads out:
//   base = number_of_points * replication_factor
//   dense_size = base * dimensions * bytes_per_dim
//   quantized_size = base * dimensions * quant_bytes
//   hnsw_size = base * m * 2 * 4 bytes * 1.2
//   id_tracker_size = base * 52 bytes
// RAM holds the dense vectors (cached), or with quantization the quantized copy (pinned) with the originals moved to
// cold, plus the HNSW index and the ID tracker. Disk holds all of these. Both get ~20% headroom.
export function estimate({ vectors, dimensions, replicas, datatype, quantization }) {
  const base = Math.max(0, vectors) * Math.max(1, replicas);
  const dense = base * Math.max(0, dimensions) * datatypes[datatype];
  const quantized = base * Math.max(0, dimensions) * quantizations[quantization];
  const hnsw = base * 16 * 2 * 4 * 1.2;
  const idTracker = base * 52;
  const ramParts = [
    quantization === 'off' ? { label: 'Dense vectors', bytes: dense } : { label: 'Quantized vectors', bytes: quantized },
    { label: 'HNSW index', bytes: hnsw },
    { label: 'ID tracker', bytes: idTracker },
  ];
  const ram = ramParts.reduce((sum, p) => sum + p.bytes, 0);
  const disk = dense + quantized + hnsw + idTracker;
  return { ramParts, ram: (ram * 1.2) / GB, disk: (disk * 1.2) / GB };
}

const formatGb = (gb) => `${gb < 10 ? gb.toFixed(2) : gb.toFixed(1)} GB`;

// The kit's num(): an empty field counts as 0.
const num = (value) => (value === '' ? 0 : Number(value));

class QdPricingCalculator extends HTMLElement {
  connectedCallback() {
    this.form = this.querySelector('form');
    if (!this.form) return;
    this.out = (name) => this.querySelector(`[data-out="${name}"]`);
    this.form.addEventListener('submit', (event) => event.preventDefault());
    this.form.addEventListener('input', () => this.update());
    this.form.addEventListener('change', () => this.update());
    // A restored form (the back button) may hold other values than the server rendered.
    this.update({ announce: false });
  }

  read() {
    const f = this.form.elements;
    return {
      vectors: num(f.vectors.value),
      dimensions: num(f.dimensions.value),
      replicas: num(f.replicas.value),
      datatype: f.datatype.value,
      quantization: f.quantization.value,
    };
  }

  update({ announce = true } = {}) {
    const result = estimate(this.read());
    const ram = formatGb(result.ram);
    const disk = formatGb(result.disk);
    this.out('ram').textContent = ram;
    this.out('disk').textContent = disk;
    result.ramParts.forEach((part, i) => {
      this.out(`part-label-${i}`).textContent = part.label;
      this.out(`part-${i}`).textContent = formatGb(part.bytes / GB);
    });
    if (!announce) return;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.out('announce').textContent = `Estimated RAM ${ram}, estimated disk ${disk}.`;
    }, 600);
  }

  disconnectedCallback() {
    clearTimeout(this.timer);
  }
}

if (!customElements.get('qd-pricing-calculator')) {
  customElements.define('qd-pricing-calculator', QdPricingCalculator);
}
