/**
 * Genetic-algorithm panelizer for rectangular PCB modules.
 *
 * Assumptions (per the prototyping use case):
 *  - All boards are rectangular.
 *  - The end user cuts side-to-side (guillotine cuts), recursively.
 *  - Goal: fit N boards inside a hard manufacturer limit (e.g. JLCPCB's 100 x
 *    100 mm tier) using only cuts a person can make with a shear /
 *    score-and-snap, and among feasible layouts use as little panel area as
 *    possible (= more headroom for the next design change).
 *
 * Approach: the chromosome IS the cut tree (a "slicing tree", as used in
 * floorplanning). Leaves are boards (with a rotation flag), internal nodes are
 * either a vertical cut (children side by side) or a horizontal cut (children
 * stacked). Every genome is guillotine-cuttable and non-overlapping by
 * construction, and the panel size is simply the size of the root, so the GA
 * has full control over order, rotation and cut direction -- and can see the
 * manufacturer limit directly in its fitness.
 */

// ---------------------------------------------------------------------------
// Domain types
// ---------------------------------------------------------------------------

export interface Board {
	/**
	 * must be unique -- chromosomes refer to boards by id so that a previous
	 * result can be reused after boards are added, removed or resized.
	 */
	id: string;
	/** width in mm */
	w: number;
	/** height in mm */
	h: number;
	/** Optional label shown in the panel preview. */
	label?: string;
}

export interface PlacedBoard extends Board {
	x: number;
	y: number;
	/**
	 * true if the board was rotated 90 degrees from its declared w/h. When true,
	 * `w` and `h` here are already the swapped (as-placed) dimensions.
	 */
	rotated: boolean;
}

/**
 * A single straight guillotine cut, in panel coordinates (mm). Always
 * axis-aligned and always edge-to-edge across the piece being cut.
 */
export interface CutLine {
	x1: number;
	y1: number;
	x2: number;
	y2: number;
}

export interface Panel {
	/** Packed region dimensions; the final outline also includes padding. */
	width: number;
	height: number;
	/** Padding between the packed boards and the combined board outline, in mm. */
	padding?: number;
	boards: PlacedBoard[];
	/**
	 * Ordered cut list: each cut only ever depends on cuts earlier in this array
	 * (parents before children).
	 */
	cuts: CutLine[];
}

export const PANEL_PADDING = 20;

export function getPanelDimensions(
	panel: Panel,
): { width: number; height: number } {
	const padding = panel.padding ?? PANEL_PADDING;
	return {
		width: panel.width + 2 * padding,
		height: panel.height + 2 * padding,
	};
}

export function getPanelBoardOutlineSource(
	panel: Panel,
): Array<string | number> {
	const padding = panel.padding ?? PANEL_PADDING;
	return [
		'R',
		0,
		panel.height + 2 * padding,
		panel.width + 2 * padding,
		panel.height + 2 * padding,
		0,
		0,
	];
}

const EPS = 1e-9;

// ---------------------------------------------------------------------------
// Chromosome: a slicing tree
// ---------------------------------------------------------------------------

/**
 * 'V' = vertical cut line: child `a` sits to the LEFT of child `b`. 'H' =
 * horizontal cut line: child `a` sits ABOVE child `b` (y grows down).
 */
export type SplitDir = 'H' | 'V';

export interface LeafNode {
	kind: 'leaf';
	id: string;
	rotated: boolean;
}

export interface SplitNode {
	kind: 'split';
	dir: SplitDir;
	a: TreeNode;
	b: TreeNode;
}

export type TreeNode = LeafNode | SplitNode;
export type Chromosome = TreeNode;

function leaf(id: string, rotated: boolean): LeafNode {
	return {
		kind: 'leaf',
		id,
		rotated,
	};
}
function split(dir: SplitDir, a: TreeNode, b: TreeNode): SplitNode {
	return {
		kind: 'split',
		dir,
		a,
		b,
	};
}

function cloneTree(n: TreeNode): TreeNode {
	return n.kind === 'leaf'
		? leaf(n.id, n.rotated)
		: split(n.dir, cloneTree(n.a), cloneTree(n.b));
}

function collect(n: TreeNode, leaves: LeafNode[], splits: SplitNode[]): void {
	if (n.kind === 'leaf') {
		leaves.push(n);
	}
	else {
		splits.push(n);
		collect(n.a, leaves, splits);
		collect(n.b, leaves, splits);
	}
}

/** Board ids in left-to-right / top-to-bottom (in-order) tree order. */
function leafIds(n: TreeNode, out: string[] = []): string[] {
	if (n.kind === 'leaf') {
		out.push(n.id);
	}
	else {
		leafIds(n.a, out);
		leafIds(n.b, out);
	}
	return out;
}

function countNodes(n: TreeNode): number {
	return n.kind === 'leaf' ? 1 : 1 + countNodes(n.a) + countNodes(n.b);
}

/**
 * Replaces the node at pre-order index `target` with `fn(node)`. Returns a new
 * tree; untouched subtrees are shared with the input.
 */
function transformAt(
	tree: TreeNode,
	target: number,
	fn: (n: TreeNode) => TreeNode,
): TreeNode {
	let counter = 0;
	const go = (n: TreeNode): TreeNode => {
		if (counter++ === target)
			return fn(n);
		if (n.kind === 'leaf')
			return n;
		const a = go(n.a);
		const b = go(n.b);
		return a === n.a && b === n.b ? n : split(n.dir, a, b);
	};
	return go(tree);
}

/** Removes the leaf(s) for which `drop` is true, collapsing parents. */
function pruneLeaves(
	n: TreeNode,
	drop: (id: string) => boolean,
): TreeNode | null {
	if (n.kind === 'leaf')
		return drop(n.id) ? null : n;
	const a = pruneLeaves(n.a, drop);
	const b = pruneLeaves(n.b, drop);
	if (!a)
		return b;
	if (!b)
		return a;
	return a === n.a && b === n.b ? n : split(n.dir, a, b);
}

// ---------------------------------------------------------------------------
// Decoder
// ---------------------------------------------------------------------------

interface Size {
	w: number;
	h: number;
}

/**
 * Turns a slicing tree into a concrete panel.
 *
 * Sizes are computed bottom-up (a V node is as wide as both children plus one
 * kerf and as tall as the taller one; an H node is the transpose), positions
 * top-down. The root size is the panel size -- no bounding box guesswork.
 *
 * Each node is given an allotted rectangle; its cut spans that whole rectangle,
 * so every recorded cut is a true edge-to-edge cut of the piece in hand at that
 * moment. If a node is smaller than the rectangle it was allotted (e.g. a
 * shorter sibling), extra "trim" cuts are emitted along its right and/or bottom
 * edge so the slack is separated off as scrap and every board ends up enclosed
 * by cuts on all four sides. (Slack narrower than the kerf can't be cut and is
 * left alone.)
 */
export function decode(
	chromosome: Chromosome,
	boards: Board[],
	kerf = 0,
	padding = PANEL_PADDING,
): Panel {
	const byId = new Map(boards.map(b => [b.id, b]));
	const sizes = new Map<TreeNode, Size>();

	const measure = (n: TreeNode): Size => {
		let s: Size;
		if (n.kind === 'leaf') {
			const b = byId.get(n.id);
			if (!b)
				throw new Error(`Chromosome references unknown board ${n.id}`);
			s = n.rotated ? { w: b.h, h: b.w } : { w: b.w, h: b.h };
		}
		else {
			const a = measure(n.a);
			const b = measure(n.b);
			s
				= n.dir === 'V'
					? { w: a.w + kerf + b.w, h: Math.max(a.h, b.h) }
					: { w: Math.max(a.w, b.w), h: a.h + kerf + b.h };
		}
		sizes.set(n, s);
		return s;
	};

	const root = measure(chromosome);
	const placed: PlacedBoard[] = [];
	const cuts: CutLine[] = [];

	// A trim cut is only possible if the blade fits inside the slack.
	const trimmable = (slack: number) => slack > EPS && slack >= kerf;

	const place = (n: TreeNode, x: number, y: number, rw: number, rh: number) => {
		const s = sizes.get(n)!;

		// Trim any slack off the right, then the bottom, of the piece in hand so
		// this node is cut free of its surroundings. Parents are always emitted
		// before children, so each cut is still edge-to-edge on the current piece.
		let cw = rw;
		let ch = rh;
		if (trimmable(rw - s.w)) {
			const cutX = x + s.w + kerf / 2;
			cuts.push({ x1: cutX, y1: y, x2: cutX, y2: y + ch });
			cw = s.w;
		}
		if (trimmable(rh - s.h)) {
			const cutY = y + s.h + kerf / 2;
			cuts.push({ x1: x, y1: cutY, x2: x + cw, y2: cutY });
			ch = s.h;
		}

		if (n.kind === 'leaf') {
			placed.push({
				...byId.get(n.id)!,
				x,
				y,
				w: s.w,
				h: s.h,
				rotated: n.rotated,
			});
			return;
		}
		const sa = sizes.get(n.a)!;
		if (n.dir === 'V') {
			const cutX = x + sa.w + kerf / 2;
			cuts.push({ x1: cutX, y1: y, x2: cutX, y2: y + ch });
			place(n.a, x, y, sa.w, ch);
			place(n.b, x + sa.w + kerf, y, cw - sa.w - kerf, ch);
		}
		else {
			const cutY = y + sa.h + kerf / 2;
			cuts.push({ x1: x, y1: cutY, x2: x + cw, y2: cutY });
			place(n.a, x, y, cw, sa.h);
			place(n.b, x, y + sa.h + kerf, cw, ch - sa.h - kerf);
		}
	};
	place(chromosome, 0, 0, root.w, root.h);

	return {
		width: root.w,
		height: root.h,
		padding,
		boards: placed,
		cuts,
	};
}

// ---------------------------------------------------------------------------
// Fitness
// ---------------------------------------------------------------------------

/**
 * Common prototyping-fab price breakpoints (mm). Not used by the fitness any
 * more (the hard limit below is), kept for reporting / UI.
 */
export const PRICE_TIERS = [100, 150, 200, 300, 400, Infinity];

export function tierOf(dim: number): number {
	return PRICE_TIERS.findIndex(max => dim <= max);
}

/** The manufacturer's hard size limit (mm), e.g. JLCPCB's 100 x 100. */
export interface Limits {
	maxWidth: number;
	maxHeight: number;
}

export function isFeasible(panel: Panel, limits: Limits): boolean {
	const { width, height } = getPanelDimensions(panel);
	return (
		width <= limits.maxWidth + EPS
		&& height <= limits.maxHeight + EPS
	);
}

/**
 * Lower is better.
 *  - Feasible panels (inside the limit) score their area, so the GA keeps
 *    squeezing for headroom even after it has found a valid layout.
 *  - Infeasible panels always score worse than any feasible one, and among
 *    themselves by how far each dimension is over its limit, relative to that
 *    limit (the worse dimension counts most). Do NOT use "area outside the
 *    limit" here: it is blind to a dimension that is already at the limit, so a
 *    100 x 250 column beats a 160 x 160 block of the same area and the GA
 *    collapses into a single strip whenever it can't reach feasibility.
 */
export function fitness(panel: Panel, limits: Limits): number {
	const { width, height } = getPanelDimensions(panel);
	let result = 0;

	result += width;
	result += height;

	if (width > limits.maxWidth) {
		result += 1e6;
	}
	if (height > limits.maxHeight) {
		result += 1e6;
	}

	return result;
}

// ---------------------------------------------------------------------------
// Genetic operators
// ---------------------------------------------------------------------------

let random = Math.random;

function mulberry32(seed: number): () => number {
	let state = seed >>> 0;
	return () => {
		state = (state + 0x6D2B79F5) >>> 0;
		let value = state;
		value = Math.imul(value ^ (value >>> 15), value | 1);
		value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
		return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
	};
}

const randInt = (n: number) => Math.floor(random() * n);
const pick = <T>(xs: T[]): T => xs[randInt(xs.length)];

function shuffle<T>(xs: T[]): T[] {
	const out = [...xs];
	for (let i = out.length - 1; i > 0; i--) {
		const j = randInt(i + 1);
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}

function randomTree(ids: string[], balanced: boolean): TreeNode {
	const order = shuffle(ids);
	const build = (lo: number, hi: number): TreeNode => {
		if (hi - lo === 1)
			return leaf(order[lo], random() < 0.5);
		const k = balanced
			? lo + Math.ceil((hi - lo) / 2)
			: lo + 1 + randInt(hi - lo - 1);
		return split(random() < 0.5 ? 'V' : 'H', build(lo, k), build(k, hi));
	};
	return build(0, order.length);
}

/**
 * Row-based ("shelf") tree: boards sorted by height are filled into rows up to
 * `targetW`, rows are stacked with H cuts, boards within a row are separated by
 * V cuts. A strong, easy-to-cut starting point for the GA to refine.
 */
function shelfTree(
	boards: Board[],
	targetW: number,
	kerf: number,
	landscape: boolean,
): TreeNode {
	const items = boards
		.map((b) => {
			const rotated = landscape ? b.h > b.w : b.w > b.h;
			return {
				id: b.id,
				rotated,
				w: rotated ? b.h : b.w,
				h: rotated ? b.w : b.h,
			};
		})
		.sort((x, y) => y.h - x.h);

	const rows: (typeof items)[] = [];
	let cur: typeof items = [];
	let curW = 0;
	for (const it of items) {
		if (cur.length && curW + kerf + it.w > targetW) {
			rows.push(cur);
			cur = [it];
			curW = it.w;
		}
		else {
			curW = cur.length ? curW + kerf + it.w : it.w;
			cur.push(it);
		}
	}
	if (cur.length)
		rows.push(cur);

	const chain = (nodes: TreeNode[], dir: SplitDir): TreeNode =>
		nodes.reduce((acc, n) => split(dir, acc, n));
	return chain(
		rows.map(r =>
			chain(
				r.map(i => leaf(i.id, i.rotated)),
				'V',
			),
		),
		'H',
	);
}

/** Order crossover (OX) on two leaf orderings. */
function orderCrossover(a: string[], b: string[]): string[] {
	const n = a.length;
	const i = randInt(n);
	const j = randInt(n);
	const lo = Math.min(i, j);
	const hi = Math.max(i, j);
	const child: (string | null)[] = Array.from({ length: n }, () => null);
	const used = new Set<string>();
	for (let k = lo; k <= hi; k++) {
		child[k] = a[k];
		used.add(a[k]);
	}
	let pos = 0;
	for (const gene of b) {
		if (used.has(gene))
			continue;
		while (child[pos] !== null) pos++;
		child[pos] = gene;
	}
	return child as string[];
}

/**
 * The child keeps parent A's tree shape (cut structure and directions), gets
 * its board order from OX(A, B), and each board's rotation from either parent.
 */
function crossover(a: Chromosome, b: Chromosome): Chromosome {
	const la: LeafNode[] = [];
	const lb: LeafNode[] = [];
	collect(a, la, []);
	collect(b, lb, []);
	const rotA = new Map(la.map(l => [l.id, l.rotated]));
	const rotB = new Map(lb.map(l => [l.id, l.rotated]));

	const order = orderCrossover(leafIds(a), leafIds(b));
	const rotated = new Map<string, boolean>();
	for (const id of order)
		rotated.set(id, random() < 0.5 ? rotA.get(id)! : rotB.get(id)!);

	let i = 0;
	const go = (n: TreeNode): TreeNode => {
		if (n.kind === 'leaf') {
			const id = order[i++];
			return leaf(id, rotated.get(id)!);
		}
		return split(n.dir, go(n.a), go(n.b));
	};
	return go(a);
}

// --- mutation moves -------------------------------------------------------

type Move = (t: TreeNode) => TreeNode;

/** Rotate one board 90 degrees. */
const rotateMove: Move = (t) => {
	const leaves: LeafNode[] = [];
	collect(t, leaves, []);
	const l = pick(leaves);
	l.rotated = !l.rotated;
	return t;
};

/** Switch one cut between vertical and horizontal. */
const flipMove: Move = (t) => {
	const splits: SplitNode[] = [];
	collect(t, [], splits);
	if (!splits.length)
		return t;
	const s = pick(splits);
	s.dir = s.dir === 'V' ? 'H' : 'V';
	return t;
};

/** Swap two boards (each keeps its own rotation). */
const swapLeavesMove: Move = (t) => {
	const leaves: LeafNode[] = [];
	collect(t, leaves, []);
	if (leaves.length < 2)
		return t;
	const i = randInt(leaves.length);
	let j = randInt(leaves.length - 1);
	if (j >= i)
		j++;
	const [p, q] = [leaves[i], leaves[j]];
	[p.id, q.id] = [q.id, p.id];
	[p.rotated, q.rotated] = [q.rotated, p.rotated];
	return t;
};

/** Mirror one cut: its two sides trade places. */
const swapChildrenMove: Move = (t) => {
	const splits: SplitNode[] = [];
	collect(t, [], splits);
	if (!splits.length)
		return t;
	const s = pick(splits);
	[s.a, s.b] = [s.b, s.a];
	return t;
};

/**
 * Tree rotation: ((A B) C) <-> (A (B C)). Changes which boards get grouped
 * together before being cut apart.
 */
const reassociateMove: Move = (t) => {
	const splits: SplitNode[] = [];
	collect(t, [], splits);
	const candidates = splits.filter(
		s => s.a.kind === 'split' || s.b.kind === 'split',
	);
	if (!candidates.length)
		return t;
	const node = pick(candidates);
	const useLeft
		= node.a.kind === 'split' && (node.b.kind === 'leaf' || random() < 0.5);
	if (useLeft) {
		const inner = node.a as SplitNode;
		const [A, B, C] = [inner.a, inner.b, node.b];
		const [d, e] = [node.dir, inner.dir];
		node.dir = e;
		node.a = A;
		node.b = split(d, B, C);
	}
	else {
		const inner = node.b as SplitNode;
		const [A, B, C] = [node.a, inner.a, inner.b];
		const [d, e] = [node.dir, inner.dir];
		node.dir = e;
		node.a = split(d, A, B);
		node.b = C;
	}
	return t;
};

/** Detach one board and re-attach it next to a random node. */
const moveLeafMove: Move = (t) => {
	if (t.kind === 'leaf')
		return t;
	const leaves: LeafNode[] = [];
	collect(t, leaves, []);
	const moved = pick(leaves);
	const rest = pruneLeaves(t, id => id === moved.id)!;
	const dir: SplitDir = random() < 0.5 ? 'V' : 'H';
	const first = random() < 0.5;
	const l = leaf(moved.id, moved.rotated);
	return transformAt(rest, randInt(countNodes(rest)), n =>
		first ? split(dir, l, n) : split(dir, n, l));
};

const MOVES: Move[] = [
	rotateMove,
	flipMove,
	swapLeavesMove,
	swapChildrenMove,
	reassociateMove,
	moveLeafMove,
];

function mutate(c: Chromosome, rate: number): Chromosome {
	let t = cloneTree(c);
	while (random() < rate) t = pick(MOVES)(t);
	return t;
}

function tournamentSelect(
	population: Chromosome[],
	scores: number[],
	size: number,
): Chromosome {
	let best = randInt(population.length);
	for (let i = 1; i < size; i++) {
		const candidate = randInt(population.length);
		if (scores[candidate] < scores[best])
			best = candidate;
	}
	return population[best];
}

// ---------------------------------------------------------------------------
// Seeds from a previous run
// ---------------------------------------------------------------------------

/**
 * Repairs a chromosome from an earlier run so it matches the current board set:
 * boards that no longer exist are removed (their cuts collapse), and new boards
 * are inserted at whichever spot / cut direction / rotation currently gives the
 * best fitness. Boards that merely changed size keep their place.
 */
function adaptSeed(
	seed: Chromosome,
	boards: Board[],
	kerf: number,
	padding: number,
	limits: Limits,
): Chromosome {
	const ids = new Set(boards.map(b => b.id));
	const evaluate = (t: TreeNode) =>
		fitness(decode(t, boards, kerf, padding), limits);

	let tree = pruneLeaves(cloneTree(seed), id => !ids.has(id));
	const present = new Set(tree ? leafIds(tree) : []);

	for (const b of boards) {
		if (present.has(b.id))
			continue;
		if (!tree) {
			tree = leaf(b.id, false);
			continue;
		}
		let best: TreeNode | null = null;
		let bestScore = Infinity;
		const nodeCount = countNodes(tree);
		for (let k = 0; k < nodeCount; k++) {
			for (const dir of ['V', 'H'] as SplitDir[]) {
				for (const first of [false, true]) {
					for (const rotated of [false, true]) {
						const l = leaf(b.id, rotated);
						const cand = transformAt(tree, k, n =>
							first ? split(dir, l, n) : split(dir, n, l));
						const s = evaluate(cand);
						if (s < bestScore) {
							bestScore = s;
							best = cand;
						}
					}
				}
			}
		}
		tree = best!;
	}
	return tree!;
}

// ---------------------------------------------------------------------------
// Genetic algorithm
// ---------------------------------------------------------------------------

export interface GAOptions extends Limits {
	populationSize: number;
	generations: number;
	tournamentSize: number;
	/**
	 * Chance of applying each successive random mutation move to a child
	 * (geometric: 0.3 means roughly 0.4 moves per child on average).
	 */
	mutationRate: number;
	eliteCount: number;
	/** mm reserved between adjacent boards for the cutting tool. */
	kerf: number;
	/** Clearance between boards and the combined board outline. */
	padding: number;
	/** Stop early after this many generations without improvement. */
	stagnationLimit: number;
	/** Deterministic random-number seed for repeatable runs. */
	seed: number;
}

export const DEFAULT_GA_OPTIONS: GAOptions = {
	populationSize: 100,
	generations: 300,
	tournamentSize: 4,
	mutationRate: 0.3,
	eliteCount: 2,
	kerf: 2,
	padding: PANEL_PADDING,
	maxWidth: 100,
	maxHeight: 100,
	stagnationLimit: 60,
	seed: 123456789,
};

export interface GAResult {
	panel: Panel;
	/** true if the final panel, including padding, fits inside the limits. */
	feasible: boolean;
	/** total board area / panel area, 0..1. Lower = more room for changes. */
	utilization: number;
	/** Human-readable problems (board too big, area impossible, ...). */
	warnings: string[];
	fitnessHistory: number[]; // best fitness per generation
	/**
	 * Feed this back into `seed` on the next call. It's matched by board id, so
	 * it still works after boards are added, removed or resized.
	 */
	bestChromosome: Chromosome;
}

function preflight(boards: Board[], opts: GAOptions): string[] {
	const warnings: string[] = [];
	const W = Math.max(0, opts.maxWidth - 2 * opts.padding);
	const H = Math.max(0, opts.maxHeight - 2 * opts.padding);
	let area = 0;
	for (const b of boards) {
		area += b.w * b.h;
		const fits = (b.w <= W && b.h <= H) || (b.h <= W && b.w <= H);
		if (!fits) {
			warnings.push(
				`Board ${b.id} (${b.w}x${b.h} mm) cannot fit within the ${W}x${H} mm usable area after padding in any orientation.`,
			);
		}
	}
	if (area > W * H) {
		warnings.push(
			`Boards total ${area.toFixed(0)} mm², more than the ${W * H} mm² usable area after padding; no layout can fit.`,
		);
	}
	return warnings;
}

/**
 * Runs the GA. Pass `seed` (a previous run's `bestChromosome`) to warm-start
 * around a known-good layout: after you tweak the design, the new layout stays
 * close to the old one and usually converges in a handful of generations. A
 * share of the population stays heuristic/random for diversity.
 */
export function runGA(
	boards: Board[],
	options: Partial<GAOptions> = {},
	seed?: Chromosome,
): GAResult {
	const opts = { ...DEFAULT_GA_OPTIONS, ...options };
	random = mulberry32(opts.seed);
	const limits: Limits = { maxWidth: opts.maxWidth, maxHeight: opts.maxHeight };
	const ids = boards.map(b => b.id);

	if (boards.length === 0)
		throw new Error('runGA needs at least one board.');
	if (new Set(ids).size !== ids.length)
		throw new Error('Board ids must be unique.');
	for (const b of boards) {
		if (!(b.w > 0 && b.h > 0))
			throw new Error(`Board ${b.id} has non-positive dimensions.`);
	}

	const warnings = preflight(boards, opts);
	const evaluate = (c: Chromosome) =>
		fitness(decode(c, boards, opts.kerf, opts.padding), limits);

	// --- initial population ---------------------------------------------------
	const population: Chromosome[] = [];
	if (seed) {
		const adapted = adaptSeed(seed, boards, opts.kerf, opts.padding, limits);
		population.push(adapted);
		const seededCount = Math.floor(opts.populationSize * 0.3);
		while (population.length < seededCount)
			population.push(mutate(adapted, 0.6));
	}

	const totalArea = boards.reduce((s, b) => s + b.w * b.h, 0);
	const usableWidth = Math.max(0, opts.maxWidth - 2 * opts.padding);
	const targetWidths = [
		usableWidth,
		usableWidth * 0.9,
		usableWidth * 0.8,
		usableWidth * 0.7,
		Math.sqrt(totalArea * 1.15),
	];
	for (const tw of targetWidths) {
		for (const landscape of [true, false]) {
			if (population.length < opts.populationSize)
				population.push(shelfTree(boards, tw, opts.kerf, landscape));
		}
	}

	while (population.length < opts.populationSize)
		population.push(randomTree(ids, random() < 0.5));

	// --- evolution
	// --------------------------------------------------------------
	const fitnessHistory: number[] = [];
	let bestChromosome = population[0];
	let bestScore = Infinity;
	let lastImprovement = 0;
	let current = population;

	for (let gen = 0; gen < opts.generations; gen++) {
		const scores = current.map(evaluate);

		for (let i = 0; i < current.length; i++) {
			if (scores[i] < bestScore - EPS) {
				bestScore = scores[i];
				bestChromosome = current[i];
				lastImprovement = gen;
			}
		}
		fitnessHistory.push(bestScore);
		if (gen - lastImprovement >= opts.stagnationLimit)
			break;

		const ranked = current
			.map((c, i) => ({ c, s: scores[i] }))
			.sort((x, y) => x.s - y.s);
		const next: Chromosome[] = ranked.slice(0, opts.eliteCount).map(r => r.c);

		while (next.length < opts.populationSize) {
			const parentA = tournamentSelect(current, scores, opts.tournamentSize);
			const parentB = tournamentSelect(current, scores, opts.tournamentSize);
			next.push(mutate(crossover(parentA, parentB), opts.mutationRate));
		}
		current = next;
	}

	const panel = decode(bestChromosome, boards, opts.kerf, opts.padding);
	const feasible = isFeasible(panel, limits);
	if (!feasible && !warnings.length) {
		const { width, height } = getPanelDimensions(panel);
		warnings.push(
			`Best layout found is ${width.toFixed(1)}x${height.toFixed(1)} mm, over the ${opts.maxWidth}x${opts.maxHeight} mm limit.`,
		);
	}

	const { width, height } = getPanelDimensions(panel);
	return {
		panel,
		feasible,
		utilization: totalArea / (width * height),
		warnings,
		fitnessHistory,
		bestChromosome,
	};
}
