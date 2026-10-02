/**
 * Minimal genetic-algorithm panelizer for rectangular PCB modules.
 *
 * Assumptions (per the prototyping use case):
 *  - All boards are rectangular.
 *  - The end user cuts side-to-side (guillotine cuts), recursively.
 *  - Goal: pack N boards onto one panel as small as possible, using only cuts a
 *    person can make with a shear / score-and-snap.
 *
 * Approach: permutation-encoded chromosome (board order + rotation choice)
 * decoded by a "guillotine free-rectangle" placer. The placer guarantees every
 * decoded layout is guillotine-cuttable and non-overlapping by construction, so
 * the GA never has to reason about geometry -- only about which order/rotation
 * produces a good result.
 */

// ---------------------------------------------------------------------------
// Domain types
// ---------------------------------------------------------------------------

export interface Board {
  id: string;
  /** width in mm */
  w: number;
  /** height in mm */
  h: number;
}

export interface PlacedBoard extends Board {
  x: number;
  y: number;
  /** true if the board was rotated 90 degrees from its declared w/h */
  rotated: boolean;
}

/** A single straight guillotine cut, in panel coordinates (mm). Always
 * axis-aligned. */
export interface CutLine {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface Panel {
  width: number;
  height: number;
  boards: PlacedBoard[];
  /** Ordered cut list: each cut only ever depends on cuts earlier in this
   * array. */
  cuts: CutLine[];
}

interface FreeRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

// A chromosome is a permutation (placement order) plus, for each board (indexed
// by its original board index, not its position in the order), a gene choosing
// which free-rectangle scoring rule to use when THAT board gets placed:
//  - false: Best Short Side Fit -- minimize the smaller leftover dimension.
//    Good general-purpose default.
//  - true:  Best Long Side Fit -- minimize the larger leftover dimension. Tends
//    to win for whichever boards end up placed against the leftover scraps near
//    the end of a run, where BSSF's slivers hurt most. No single rule dominates
//    in general (see Jylanki, "A Thousand Ways to Pack the Bin"), so rather
//    than hardcoding when to switch, the GA is left to evolve, per board, which
//    rule helps -- it can learn "board X wants long-side-fit" without us ever
//    deciding which board that is.
export interface Chromosome {
  order: number[]; // permutation of board indices
  longSideFit: boolean[]; // length == boards.length, indexed by board index
}

const BIN_MARGIN = 1e6; // effectively unbounded starting free rectangle

/**
 * Places boards, in chromosome order, into the best-fitting free rectangle
 * available at that point, then splits the used free rectangle with a
 * guillotine cut. This is the classic "guillotine free rectangle" packer (see
 * Jylanki, "A Thousand Ways to Pack the Bin", 2010) -- every split is a single
 * straight cut across the rectangle being divided, so the whole panel remains
 * cuttable with a sequence of edge-to-edge cuts.
 */
export function decode(
  chromosome: Chromosome,
  boards: Board[],
  kerf = 0,
): Panel {
  let freeRects: FreeRect[] = [{ x: 0, y: 0, w: BIN_MARGIN, h: BIN_MARGIN }];
  const placed: PlacedBoard[] = [];
  const cuts: CutLine[] = [];

  for (const boardIdx of chromosome.order) {
    const board = boards[boardIdx];
    const preferLongSide = chromosome.longSideFit[boardIdx];
    const candidates = pickBestFreeRect(
      freeRects,
      board.w,
      board.h,
      kerf,
      preferLongSide,
    );
    if (!candidates) {
      // Should not happen given the effectively unbounded starting rect, but
      // fail loudly rather than silently dropping a board.
      throw new Error(`No free rectangle could fit board ${board.id}`);
    }
    const { rectIndex, rotated, w, h } = candidates;
    const rect = freeRects[rectIndex];

    placed.push({ ...board, x: rect.x, y: rect.y, rotated, w, h });

    freeRects.splice(rectIndex, 1);
    const split = splitGuillotine(rect, w, h, kerf);
    freeRects.push(...split.freeRects);
    cuts.push(...split.cuts);
    freeRects = pruneRedundant(freeRects);
  }

  const width = Math.max(...placed.map((b) => b.x + b.w));
  const height = Math.max(...placed.map((b) => b.y + b.h));
  return {
    width,
    height,
    boards: placed,
    cuts: clipCutsToPanel(cuts, width, height),
  };
}

function pickBestFreeRect(
  freeRects: FreeRect[],
  w: number,
  h: number,
  kerf: number,
  preferLongSide: boolean,
): { rectIndex: number; rotated: boolean; w: number; h: number } | null {
  let best: {
    rectIndex: number;
    rotated: boolean;
    w: number;
    h: number;
    score: number;
  } | null = null;

  for (let i = 0; i < freeRects.length; i++) {
    const r = freeRects[i];
    for (const rotated of [false, true]) {
      const bw = rotated ? h : w;
      const bh = rotated ? w : h;
      // The board must fit along with its trailing kerf allowance, so the next
      // board (to the right / below) never lands closer than one blade-width
      // away.
      if (bw + kerf <= r.w && bh + kerf <= r.h) {
        const leftoverW = r.w - (bw + kerf);
        const leftoverH = r.h - (bh + kerf);
        // Short Side Fit: prefer the free rect leaving the smallest leftover on
        // its shorter side. Long Side Fit: prefer the free rect leaving the
        // smallest leftover on its LONGER side instead -- better near the end
        // of a run when only awkward scraps remain.
        const score = preferLongSide
          ? Math.max(leftoverW, leftoverH)
          : Math.min(leftoverW, leftoverH);
        if (!best || score < best.score) {
          best = { rectIndex: i, rotated, w: bw, h: bh, score };
        }
      }
    }
  }
  return best;
}

/**
 * Splits a free rectangle after placing a (w x h) board in its corner,
 * reserving `kerf` extra space beyond the board on the right/bottom so the
 * blade has room, and records the physical straight cuts a person would make to
 * actually separate the board from its leftovers. The cut direction (which axis
 * is cut first) follows the "shorter leftover axis" rule: whichever leftover is
 * currently smaller gets peeled off first, which tends to keep the remaining
 * offcut usable for later boards.
 */
function splitGuillotine(
  rect: FreeRect,
  w: number,
  h: number,
  kerf: number,
): { freeRects: FreeRect[]; cuts: CutLine[] } {
  const weff = w + kerf;
  const heff = h + kerf;
  const rightW = rect.w - weff;
  const bottomH = rect.h - heff;
  const freeRects: FreeRect[] = [];
  const cuts: CutLine[] = [];

  if (rightW <= 0 && bottomH <= 0) return { freeRects, cuts };

  // Cut lines are marked through the middle of the reserved kerf gap.
  const splitHorizontally = rightW < bottomH;

  if (splitHorizontally) {
    const cutY = rect.y + h + kerf / 2;
    cuts.push({ x1: rect.x, y1: cutY, x2: rect.x + rect.w, y2: cutY });
    if (bottomH > 0)
      freeRects.push({ x: rect.x, y: rect.y + heff, w: rect.w, h: bottomH });
    if (rightW > 0) {
      const cutX = rect.x + w + kerf / 2;
      cuts.push({ x1: cutX, y1: rect.y, x2: cutX, y2: rect.y + heff });
      freeRects.push({ x: rect.x + weff, y: rect.y, w: rightW, h: heff });
    }
  } else {
    const cutX = rect.x + w + kerf / 2;
    cuts.push({ x1: cutX, y1: rect.y, x2: cutX, y2: rect.y + rect.h });
    if (rightW > 0)
      freeRects.push({ x: rect.x + weff, y: rect.y, w: rightW, h: rect.h });
    if (bottomH > 0) {
      const cutY = rect.y + h + kerf / 2;
      cuts.push({ x1: rect.x, y1: cutY, x2: rect.x + weff, y2: cutY });
      freeRects.push({ x: rect.x, y: rect.y + heff, w: weff, h: bottomH });
    }
  }
  return { freeRects, cuts };
}

/**
 * Drops the parts of recorded cuts that fall outside the panel's final bounding
 * box (they were only needed to separate a board from unused scrap in the
 * effectively-infinite starting sheet) and drops cuts that land exactly on the
 * panel edge, since those aren't internal cuts at all.
 */
function clipCutsToPanel(
  cuts: CutLine[],
  width: number,
  height: number,
): CutLine[] {
  const out: CutLine[] = [];
  for (const c of cuts) {
    if (c.x1 === c.x2) {
      const x = c.x1;
      if (x <= 0 || x >= width) continue;
      const y1 = Math.max(0, Math.min(c.y1, height));
      const y2 = Math.max(0, Math.min(c.y2, height));
      if (y2 - y1 > 0) out.push({ x1: x, y1, x2: x, y2 });
    } else {
      const y = c.y1;
      if (y <= 0 || y >= height) continue;
      const x1 = Math.max(0, Math.min(c.x1, width));
      const x2 = Math.max(0, Math.min(c.x2, width));
      if (x2 - x1 > 0) out.push({ x1, y1: y, x2, y2: y });
    }
  }
  return out;
}

/** Drops free rectangles that are fully contained in another (keeps the list
 * small). */
function pruneRedundant(rects: FreeRect[]): FreeRect[] {
  return rects.filter(
    (a, i) => !rects.some((b, j) => i !== j && contains(b, a)),
  );
}

function contains(outer: FreeRect, inner: FreeRect): boolean {
  return (
    inner.x >= outer.x &&
    inner.y >= outer.y &&
    inner.x + inner.w <= outer.x + outer.w &&
    inner.y + inner.h <= outer.y + outer.h
  );
}

// ---------------------------------------------------------------------------
// Fitness
// ---------------------------------------------------------------------------

/**
 * Common prototyping-fab price breakpoints (mm), exposed for reporting/UI
 * purposes only -- fitness below is fully custom now, this is just handy for
 * showing "which price tier did this land in" without recomputing it.
 */
export const PRICE_TIERS = [100, 150, 200, 300, 400, Infinity];

export function tierOf(dim: number): number {
  return PRICE_TIERS.findIndex((max) => dim <= max);
}

function mmToMil(mm: number): number {
  return mm * 39.3700787402;
}

export function fitness(panel: Panel): number {
  const { width, height } = panel;

  let result = 0;

  result += Math.abs(width - height) * 1e-4;

  const boardSizeLimit = mmToMil(100);

  if (width > boardSizeLimit) {
    result += 1e10;
    result += (width - boardSizeLimit) * 1e1;
  }
  if (height > boardSizeLimit) {
    result += 1e10;
    result += (height - boardSizeLimit) * 1e1;
  }

  // The final area is not that important, and can be achieved by having small
  // sides
  result += width * height * 1e-6;

  return result;
}

// ---------------------------------------------------------------------------
// Genetic algorithm
// ---------------------------------------------------------------------------

export interface GAOptions {
  populationSize: number;
  generations: number;
  tournamentSize: number;
  mutationRate: number;
  eliteCount: number;
  /** mm reserved between adjacent boards (and from the panel edge) for the
   * cutting tool. */
  kerf: number;
}

export const DEFAULT_GA_OPTIONS: GAOptions = {
  populationSize: 60,
  generations: 150,
  tournamentSize: 4,
  mutationRate: 0.15,
  eliteCount: 2,
  kerf: 2,
};

function randomChromosome(n: number): Chromosome {
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const longSideFit = Array.from({ length: n }, () => Math.random() < 0.5);
  return { order, longSideFit };
}

/** Order crossover (OX) on the placement order; uniform crossover on the
 * per-board fit-rule genes. */
function crossover(a: Chromosome, b: Chromosome): Chromosome {
  const n = a.order.length;
  const start = Math.floor(Math.random() * n);
  const end = start + Math.floor(Math.random() * (n - start));
  const order: (number | null)[] = new Array(n).fill(null);

  for (let i = start; i <= end; i++) order[i] = a.order[i];

  let fillPos = (end + 1) % n;
  for (let i = 0; i < n; i++) {
    const gene = b.order[(end + 1 + i) % n];
    if (!order.includes(gene)) {
      order[fillPos] = gene;
      fillPos = (fillPos + 1) % n;
    }
  }

  const longSideFit = a.longSideFit.map((flag, i) =>
    Math.random() < 0.5 ? flag : b.longSideFit[i],
  );
  return { order: order as number[], longSideFit };
}

function mutate(chromosome: Chromosome, rate: number): Chromosome {
  const order = [...chromosome.order];
  const longSideFit = [...chromosome.longSideFit];
  if (Math.random() < rate) {
    const i = Math.floor(Math.random() * order.length);
    const j = Math.floor(Math.random() * order.length);
    [order[i], order[j]] = [order[j], order[i]];
  }
  if (Math.random() < rate) {
    const i = Math.floor(Math.random() * longSideFit.length);
    longSideFit[i] = !longSideFit[i];
  }
  return { order, longSideFit };
}

function tournamentSelect(
  population: Chromosome[],
  scores: number[],
  size: number,
): Chromosome {
  let best = Math.floor(Math.random() * population.length);
  for (let i = 1; i < size; i++) {
    const candidate = Math.floor(Math.random() * population.length);
    if (scores[candidate] < scores[best]) best = candidate;
  }
  return population[best];
}

export interface GAResult {
  panel: Panel;
  fitnessHistory: number[]; // best fitness per generation
  /** Feed this back into `seed` on the next call to keep improving instead of
   * restarting. */
  bestChromosome: Chromosome;
}

/**
 * Runs the GA. Pass `seed` (a previous run's `bestChromosome`, same board
 * set/order) to warm-start the population around a known-good solution instead
 * of starting from scratch every time -- otherwise a second, fully-random run
 * can regress below what the first run already found. A fraction of the
 * population still stays random for diversity.
 */
export function runGA(
  boards: Board[],
  options: Partial<GAOptions> = {},
  seed?: Chromosome,
): GAResult {
  const opts = { ...DEFAULT_GA_OPTIONS, ...options };
  const n = boards.length;

  let population: Chromosome[];
  if (seed && seed.order.length === n) {
    population = [seed];
    const seededCount = Math.max(2, Math.floor(opts.populationSize * 0.3));
    while (population.length < seededCount) population.push(mutate(seed, 0.3));
    while (population.length < opts.populationSize)
      population.push(randomChromosome(n));
  } else {
    population = Array.from({ length: opts.populationSize }, () =>
      randomChromosome(n),
    );
  }

  const fitnessHistory: number[] = [];
  let bestChromosome = population[0];
  let bestScore = Infinity;

  for (let gen = 0; gen < opts.generations; gen++) {
    const scores = population.map((c) => fitness(decode(c, boards, opts.kerf)));

    // Track the best-ever individual.
    for (let i = 0; i < population.length; i++) {
      if (scores[i] < bestScore) {
        bestScore = scores[i];
        bestChromosome = population[i];
      }
    }
    fitnessHistory.push(bestScore);

    // Build next generation: elitism + tournament selection + OX + mutation.
    const ranked = population
      .map((c, i) => ({ c, s: scores[i] }))
      .sort((x, y) => x.s - y.s);
    const next: Chromosome[] = ranked.slice(0, opts.eliteCount).map((r) => r.c);

    while (next.length < opts.populationSize) {
      const parentA = tournamentSelect(population, scores, opts.tournamentSize);
      const parentB = tournamentSelect(population, scores, opts.tournamentSize);
      const child = mutate(crossover(parentA, parentB), opts.mutationRate);
      next.push(child);
    }
    population = next;
  }

  return {
    panel: decode(bestChromosome, boards, opts.kerf),
    fitnessHistory,
    bestChromosome,
  };
}
