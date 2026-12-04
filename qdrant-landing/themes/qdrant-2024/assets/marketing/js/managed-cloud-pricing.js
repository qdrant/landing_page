// /pricing/managed-cloud/: show one region at a time, picked by provider and
// region. The page renders every region, so it still works without this script.
// The selected region is kept in the URL hash, for example #aws-us-east-1.
document.addEventListener('DOMContentLoaded', function () {
  const root = document.querySelector('[data-managed-cloud-pricing]');
  if (!root) return;

  const controls = root.querySelector('[data-mcp-controls]');
  const providerButtons = root.querySelectorAll('[data-mcp-provider]');
  const pickers = root.querySelectorAll('[data-mcp-picker]');
  const selects = root.querySelectorAll('[data-mcp-select]');
  const regions = root.querySelectorAll('[data-mcp-region]');
  if (!controls || regions.length === 0) return;

  const regionIds = new Set(Array.from(regions, (r) => r.dataset.mcpRegion));
  const defaultRegion = regionIds.has('aws-us-east-1') ? 'aws-us-east-1' : regions[0].dataset.mcpRegion;

  function providerOf(regionId) {
    const el = root.querySelector(`[data-mcp-region="${CSS.escape(regionId)}"]`);
    return el ? el.dataset.mcpRegionProvider : null;
  }

  function show(regionId, updateHash) {
    if (!regionIds.has(regionId)) regionId = defaultRegion;
    const provider = providerOf(regionId);

    providerButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mcpProvider === provider)));
    pickers.forEach((p) => (p.hidden = p.dataset.mcpPicker !== provider));
    selects.forEach((s) => {
      if (s.dataset.mcpSelect === provider) s.value = regionId;
    });
    regions.forEach((r) => (r.hidden = r.dataset.mcpRegion !== regionId));

    if (updateHash) history.replaceState(null, '', `#${regionId}`);
  }

  providerButtons.forEach((button) => {
    button.addEventListener('click', () => {
      // Keep the region last picked for this provider, or take its first one.
      const select = root.querySelector(`[data-mcp-select="${CSS.escape(button.dataset.mcpProvider)}"]`);
      if (select) show(select.value, true);
    });
  });

  selects.forEach((select) => {
    select.addEventListener('change', () => show(select.value, true));
  });

  window.addEventListener('hashchange', () => show(location.hash.slice(1), false));

  controls.hidden = false;
  show(decodeURIComponent(location.hash.slice(1)), false);
});
