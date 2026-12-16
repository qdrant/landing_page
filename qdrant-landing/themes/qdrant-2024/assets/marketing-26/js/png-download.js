/**
 * <qd-png-download>: downloads the SVG its link points at as a PNG, drawn in the browser
 * (partials/marketing-26/components/png-download.html, the kit's PngDownload, web/lib/png-download.tsx). A click draws
 * the SVG on a transparent canvas at data-scale times its own size (8 by default) and saves it as data-filename.
 * Without this module, or if drawing fails, the link downloads the SVG itself.
 */

async function drawPng(src, scale) {
  const svg = await fetch(src).then((response) => {
    if (!response.ok) throw new Error(`${response.status} ${src}`);
    return response.text();
  });
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);
    canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height);
    return await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  } finally {
    URL.revokeObjectURL(url);
  }
}

class QdPngDownload extends HTMLElement {
  connectedCallback() {
    if (this.link) return;
    this.link = this.querySelector('a[href]');
    this.link?.addEventListener('click', (event) => this.download(event));
  }

  async download(event) {
    event.preventDefault();
    const src = this.link.href;
    try {
      const png = await drawPng(src, Number(this.dataset.scale) || 8);
      if (!png) throw new Error('no PNG');
      const save = document.createElement('a');
      save.href = URL.createObjectURL(png);
      save.download = this.dataset.filename || 'download.png';
      save.click();
      setTimeout(() => URL.revokeObjectURL(save.href), 0);
    } catch {
      // Couldn't draw it: download the SVG, as without scripts.
      const save = document.createElement('a');
      save.href = src;
      save.download = '';
      save.click();
    }
  }
}

if (!customElements.get('qd-png-download')) customElements.define('qd-png-download', QdPngDownload);
