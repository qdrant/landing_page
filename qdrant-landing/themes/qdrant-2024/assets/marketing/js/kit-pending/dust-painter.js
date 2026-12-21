// KIT-PENDING: the kit's DustPainter (web/patterns/explorations/dust.ts) with the two methods qdrant-brand-kit PR #129
// adds to it, for a layer that paints its own particles: the home planet's ring (./vector-planet.tsx). The bodies are
// the PR's, word for word; the fields they read are private only to TypeScript. Delete with this folder once the kit
// pin includes #129.
import { DustPainter as KitDustPainter } from 'qdrant-brand-kit/web/patterns/explorations/dust.ts';

export class DustPainter extends KitDustPainter {
  // Offers a particle as a vector the pointer can pick, after begin().
  pick(x, y, id) {
    if (this.picking) this.picks.push(x, y, id);
  }

  // Draws only the spider.
  spider(ctx, focus) {
    if (this.picking || this.fade > 0) this.focus(ctx, focus);
  }
}
