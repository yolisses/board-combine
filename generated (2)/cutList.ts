import { CutLine, PanelizerConfig } from './types';
import { Shelf } from './shelfPacker';

/**
 * Builds a two-pass cut list from a shelf layout:
 *   Pass 1 (horizontal cuts) separates shelves from each other, each
 *     spanning the full usable panel width.
 *   Pass 2 (vertical cuts) separates boards within a shelf, each spanning
 *     the full height of that shelf.
 *
 * Every cut is edge-to-edge across whatever piece it belongs to at the
 * time it's made (the whole panel for pass 1, a shelf strip for pass 2),
 * so a consumer can do all pass-1 cuts first, then handle each resulting
 * strip independently for pass 2.
 */
export function buildCutList(
  shelves: Shelf[],
  config: PanelizerConfig
): CutLine[] {
  const cuts: CutLine[] = [];

  const usableX = config.edgeMargin;
  const usableWidth = config.panelWidth - config.edgeMargin * 2;

  // Pass 1: horizontal cuts between consecutive shelves.
  for (let i = 0; i < shelves.length - 1; i++) {
    const current = shelves[i];
    const cutY = current.y + current.height + config.boardMargin;
    cuts.push({
      orientation: 'horizontal',
      position: cutY,
      start: usableX,
      end: usableX + usableWidth,
      pass: 1,
    });
  }

  // Pass 2: vertical cuts between consecutive boards within each shelf.
  for (const shelf of shelves) {
    const shelfTop = shelf.y;
    const shelfBottom = shelf.y + shelf.height;
    for (let i = 0; i < shelf.boards.length - 1; i++) {
      const current = shelf.boards[i];
      const cutX = current.x + current.width + config.boardMargin;
      cuts.push({
        orientation: 'vertical',
        position: cutX,
        start: shelfTop,
        end: shelfBottom,
        pass: 2,
      });
    }
  }

  return cuts;
}
