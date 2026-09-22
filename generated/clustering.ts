import { BoardSpec } from './types';

/**
 * Rounds every board's width/height UP to the nearest whole mil. Board
 * sizes may arrive as fractional values (e.g. converted from mm); the
 * packer only ever works with integers on the 1 mil grid, so this must run
 * before anything else touches board dimensions. Rounding up (never down)
 * guarantees the placed footprint is never smaller than the design needs.
 */
export function roundUpToGrid(boards: BoardSpec[]): BoardSpec[] {
  return boards.map((b) => ({
    ...b,
    width: Math.ceil(b.width),
    height: Math.ceil(b.height),
  }));
}

/** Expand `quantity` shorthand into individual BoardSpec instances. */
export function expandQuantities(boards: BoardSpec[]): BoardSpec[] {
  const expanded: BoardSpec[] = [];
  for (const b of boards) {
    const qty = b.quantity && b.quantity > 0 ? b.quantity : 1;
    const designId = b.designId ?? b.id;
    if (qty === 1) {
      expanded.push({ ...b, designId, quantity: undefined });
      continue;
    }
    for (let i = 0; i < qty; i++) {
      expanded.push({ ...b, id: `${b.id}-${i}`, designId, quantity: undefined });
    }
  }
  return expanded;
}

/**
 * Orders boards so that:
 *  1. Identical designs (same designId) are grouped consecutively, which
 *     tends to place them adjacently and lets the consumer reuse one
 *     mental "cut pattern" for repeated boards.
 *  2. Groups are ordered by their tallest board, descending — this is the
 *     standard First-Fit-Decreasing-height heuristic for shelf packing.
 *  3. Within a group, boards are ordered by width, descending.
 *
 * This is a pure sort — it does NOT force identical designs into a shared
 * sub-rectangle. That's a natural next step if tighter grouping is needed
 * (e.g. pack each design cluster into its own bounding block first, then
 * treat that block as a single "super board" for the outer packer).
 */
export function clusterAndSort(boards: BoardSpec[]): BoardSpec[] {
  const groups = new Map<string, BoardSpec[]>();
  for (const b of boards) {
    const key = b.designId ?? b.id;
    const list = groups.get(key) ?? [];
    list.push(b);
    groups.set(key, list);
  }

  const groupList = Array.from(groups.values());
  for (const g of groupList) {
    g.sort((a, b) => b.width - a.width);
  }
  groupList.sort((a, b) => {
    const maxHeightA = Math.max(...a.map((x) => x.height));
    const maxHeightB = Math.max(...b.map((x) => x.height));
    return maxHeightB - maxHeightA;
  });

  return groupList.flat();
}
