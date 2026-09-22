# pcb-panelizer

Fits multiple PCB bounding rectangles onto a panel (default 100x100mm) using
**shelf (strip) packing**, so every cut is a single straight line from one
side of the current piece to the other — no interior stops.

Everything runs on an **integer 1 mil grid**: panel size, margins, board
positions and cut positions are all whole mils. Board dimensions are
rounded UP to the nearest mil so nothing ends up smaller than specified.

Cuts are assumed to be made with a **zero-width tool (e.g. an X-Acto
knife)** — there's no kerf allowance. Instead, the gap reserved between
adjacent boards is `2 x boardMargin`, with the cut placed exactly in the
middle, so each board keeps the full `boardMargin` clearance from the cut
on its own side.

```
npm install
npm run dev     # runs the example in src/index.ts
npm run build   # compiles to dist/
```

## How it works

1. `clustering.ts` expands `quantity` shorthand, rounds every board's
   width/height up to a whole mil (`roundUpToGrid`), and groups identical
   designs (`designId`) next to each other, sorted tallest-first.
2. `shelfPacker.ts` walks the sorted boards, packing them left-to-right
   into shelves (rows); a new shelf starts when a board doesn't fit the
   current row's remaining width. Rotation is tried automatically unless
   `allowRotation: false` is set on a board.
3. `cutList.ts` reconstructs the resulting cuts as two passes:
   - Pass 1: horizontal cuts separating shelves (full panel width).
   - Pass 2: vertical cuts separating boards within a shelf (full shelf
     height).
4. `validate.ts` checks the result for out-of-bounds or too-close boards.
5. `index.ts` wires it together and adds `packAll()`, which starts a new
   panel for any boards that didn't fit (multi-panel overflow).

## Config

```ts
interface PanelizerConfig {
  panelWidth: number;   // whole mils
  panelHeight: number;  // whole mils
  edgeMargin: number;   // clearance from panel border, whole mils
  boardMargin: number;  // clearance kept on each side of a cut, whole mils
}
```

Use `mmToMils()` / `inchesToMils()` from `units.ts` if your source
dimensions are in mm or inches — both round up to the nearest mil.

## Extension points already structured in

- **Rotation** — per-board `allowRotation` flag, already implemented.
- **Integer grid** — all packing math is whole mils; `roundUpToGrid`
  is the single place dimensions get snapped to the grid.
- **Clustering** — `clustering.ts` groups identical designs; currently a
  sort only. A tighter version would pack each design cluster into its own
  sub-rectangle first and treat that as one "super board" for the outer
  packer.
- **Multi-panel overflow** — `packAll()` in `index.ts`.
- **Validation** — `validate.ts`, run after every pack.
- **Denser packing** — the shelf strategy trades some density for
  guaranteed simple cuts. A recursive guillotine packer (free-rectangle
  split/merge) can be added as an alternative to `packShelf` with the same
  `(boards, config) => PanelResult` signature, reusing clustering, cutList,
  and validate as-is. Cut-list generation for that strategy would need to
  walk the split tree instead of shelf boundaries.
- **Cut-count minimization** — not yet scored; if you add multiple
  strategies (shelf vs. guillotine, or several sort orders), compare
  `cutList.length` / total cut length across candidates and keep the best.
- **Non-zero-width tools** — if a future cutting method does remove
  material (router, V-score), reintroduce a `kerf` field and fold it back
  into the `2 x boardMargin` gap calculation in `shelfPacker.ts` /
  `cutList.ts`.

