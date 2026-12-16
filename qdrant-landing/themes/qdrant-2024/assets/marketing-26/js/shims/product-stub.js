/**
 * A stand-in for the kit's product package (@qdrant/product, a workspace package inside the kit that npm doesn't
 * link), for kit modules that marketing-26 imports unmodified. The deploy stage (web/visuals/diagrams/deploy-stage.tsx)
 * lays the Console's real RAM chart over its canvas on the metrics tab; marketing-26 draws the canvas only, so the
 * product parts render nothing. Wired in through js.Build's `shims` (partials/marketing-26/scripts.html).
 */
export const ProductPart = () => null;
export const RamChart = () => null;
