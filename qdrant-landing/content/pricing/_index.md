---
# The Pricing page on the marketing-26 design, at /pricing/. It follows the brand kit's web/pages/pricing.tsx, with its
# copy word for word from the kit's web/content (site.ts pricingHero; conversion.ts pricingTiers, supportPlans,
# pricingFaq; pricing.ts featuresByTier, pricingMarketplace, pricingCta), except the tables, which keep the site's own
# copy. The title and description are the old page's. No sizing calculator on the page (the kit, Head of Growth,
# 2026-12-15): the hero's note links to the one on cloud.qdrant.io.
#
# Its sections are the files in content/page-sections/pricing/ (`sectionsFrom`, since this folder holds the
# comparison page, /pricing/comparison/, whose sections are in content/page-sections/pricing-comparison/), in the order
# of their weights (partials/marketing-26/lib/page-sections.html). Each one's `section` names its partial
# (partials/marketing-26/sections/<section>.html), and the rest of its front matter is that section's params.

title: "Pricing for Cloud and Vector Database Solutions  Qdrant"
description: "Explore Qdrant Cloud and Enterprise solutions for your vector search applications. Choose the right deployment option and explore transparent pricing plans."
type: marketing-26/pricing
outputs: [html, markdown]
sectionsFrom: /page-sections/pricing
---
