/**
 * Segment tracking for Customer Journey Pages: every click, scroll depth, and section views. The same
 * part-neutral helpers the old marketing pages use (assets/lib/analytics/segment-helpers.js).
 * A page opts in with `journeyTracking: true` in its front matter (layouts/marketing-26/baseof.html).
 *
 * Section views and clicks are named after the section's first class, so marketing-26 sections put their own
 * name first (class="feature-grid section web-seam").
 */
import { trackAllClicksIn, trackScrollDepth, trackSectionViews } from '../../lib/analytics/segment-helpers';

trackAllClicksIn(document);
trackScrollDepth();
trackSectionViews();
