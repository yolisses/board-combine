import { BoardSpec, PanelizerConfig, PanelResult, PlacedBoard } from './types';
import { clusterAndSort, expandQuantities, roundUpToGrid } from './clustering';
import { buildCutList } from './cutList';

interface ShelfBoardPlacement {
  spec: BoardSpec;
  width: number;
  height: number;
  rotated: boolean;
}

interface Shelf {
  y: number;
  height: number;
  boards: (PlacedBoard & { spec: BoardSpec })[];
}

/**
 * Packs boards into a single panel using shelf (strip) packing.
 *
 * Why shelf packing instead of a general guillotine recursion: every cut it
 * produces is, by construction, a single straight line spanning either the
 * full usable panel width (shelf separators) or the full height of one
 * shelf (board separators within that shelf). That directly satisfies the
 * "cuts go edge-to-edge, no hard stops" requirement, at a small cost in
 * packing density versus a denser recursive guillotine packer.
 *
 * Swapping in a denser strategy later only requires implementing another
 * function with this same signature and reusing clustering/cutList/validate.
 */
export function packShelf(
  boards: BoardSpec[],
  config: PanelizerConfig
): PanelResult {
  // The cut between two boards is assumed to have zero width (e.g. an
  // X-Acto knife). To guarantee `boardMargin` clearance on BOTH sides of
  // that cut, the reserved gap between adjacent boards/shelves must be
  // 2x boardMargin, with the cut placed exactly in the middle.
  const spacing = config.boardMargin * 2;
  const minUsable =
    config.minUsableDimension ?? Math.max(config.boardMargin * 2, 1);

  const usableX = config.edgeMargin;
  const usableY = config.edgeMargin;
  const usableWidth = config.panelWidth - config.edgeMargin * 2;
  const usableHeight = config.panelHeight - config.edgeMargin * 2;

  const expanded = roundUpToGrid(expandQuantities(boards));
  const ordered = clusterAndSort(expanded);

  const shelves: Shelf[] = [];
  const unplaced: BoardSpec[] = [];

  let cursorY = usableY;

  for (const spec of ordered) {
    const orientations = chooseOrientations(spec);

    let placedOnExistingShelf = false;

    // Try to fit onto the current (last) shelf first.
    const currentShelf = shelves[shelves.length - 1];
    if (currentShelf) {
      const usedWidth = shelfUsedWidth(currentShelf, usableX, spacing);
      const remainingWidth = usableX + usableWidth - usedWidth;

      const fit = pickBestOrientation(
        orientations,
        remainingWidth,
        currentShelf.height,
        true
      );

      if (fit) {
        addBoardToShelf(currentShelf, spec, fit, usedWidth, spacing);
        placedOnExistingShelf = true;
      }
    }

    if (placedOnExistingShelf) continue;

    // Otherwise start a new shelf.
    const fit = pickBestOrientation(orientations, usableWidth, Infinity, false);
    if (!fit) {
      unplaced.push(spec);
      continue;
    }

    const shelfTopY = shelves.length === 0 ? usableY : cursorY + spacing;
    if (shelfTopY + fit.height > usableY + usableHeight) {
      unplaced.push(spec);
      continue;
    }

    const shelf: Shelf = { y: shelfTopY, height: fit.height, boards: [] };
    addBoardToShelf(shelf, spec, fit, usableX, spacing);
    shelves.push(shelf);
    cursorY = shelfTopY + fit.height;
  }

  const placed: PlacedBoard[] = [];
  shelves.forEach((shelf, shelfIndex) => {
    for (const b of shelf.boards) {
      placed.push({
        id: b.id,
        designId: b.designId,
        x: b.x,
        y: b.y,
        width: b.width,
        height: b.height,
        rotated: b.rotated,
        shelfIndex,
      });
    }
  });

  const cutList = buildCutList(shelves, config);

  // Discard degenerate leftover space smaller than minUsable — nothing to
  // do with it here since shelf packing doesn't track free rects
  // explicitly, but this hook exists for a future denser strategy that
  // does need to prune slivers.
  void minUsable;

  return { panel: config, placed, unplaced, cutList };
}

function chooseOrientations(spec: BoardSpec): ShelfBoardPlacement[] {
  const base: ShelfBoardPlacement = {
    spec,
    width: spec.width,
    height: spec.height,
    rotated: false,
  };
  if (spec.allowRotation === false) return [base];
  return [
    base,
    { spec, width: spec.height, height: spec.width, rotated: true },
  ];
}

function pickBestOrientation(
  options: ShelfBoardPlacement[],
  availableWidth: number,
  shelfHeight: number,
  mustFitShelfHeight: boolean
): ShelfBoardPlacement | null {
  const candidates = options.filter((o) => o.width <= availableWidth);
  if (candidates.length === 0) return null;

  if (mustFitShelfHeight) {
    const fitsExisting = candidates.filter((o) => o.height <= shelfHeight);
    if (fitsExisting.length > 0) {
      // Prefer the one that wastes the least shelf height.
      return fitsExisting.sort((a, b) => b.height - a.height)[0];
    }
    return null;
  }

  // New shelf: prefer the orientation with the smaller height, since that
  // keeps future shelves shorter (denser overall).
  return candidates.sort((a, b) => a.height - b.height)[0];
}

function shelfUsedWidth(shelf: Shelf, usableX: number, spacing: number): number {
  if (shelf.boards.length === 0) return usableX;
  const last = shelf.boards[shelf.boards.length - 1];
  return last.x + last.width + spacing;
}

function addBoardToShelf(
  shelf: Shelf,
  spec: BoardSpec,
  fit: ShelfBoardPlacement,
  x: number,
  _spacing: number
): void {
  shelf.boards.push({
    id: spec.id,
    designId: spec.designId ?? spec.id,
    x,
    y: shelf.y,
    width: fit.width,
    height: fit.height,
    rotated: fit.rotated,
    shelfIndex: -1, // filled in later
    spec,
  });
}

export type { Shelf };
