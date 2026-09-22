import { packShelf } from './shelfPacker';
import { BoardSpec, PanelizerConfig, PanelResult } from './types';
import { mmToMils } from './units';
import { validate } from './validate';

export { packShelf } from './shelfPacker';
export * from './types';
export { inchesToMils, mmToMils } from './units';
export { validate } from './validate';

/**
 * Packs boards into as many panels as needed. Greedy: fills one panel,
 * takes whatever didn't fit, starts a new panel, repeats. Stops if a pass
 * makes no progress (e.g. a single board is larger than the panel) to
 * avoid looping forever.
 */
export function packAll(
  boards: BoardSpec[],
  config: PanelizerConfig,
  maxPanels = 20
): PanelResult[] {
  const panels: PanelResult[] = [];
  let remaining = boards;

  while (remaining.length > 0 && panels.length < maxPanels) {
    const result = packShelf(remaining, config);
    panels.push(result);

    if (result.unplaced.length === remaining.length) {
      // No progress made — remaining boards cannot possibly fit.
      break;
    }
    remaining = result.unplaced;
  }

  return panels;
}

// --- Example usage -----------------------------------------------------
// Run with: npx ts-node src/index.ts
if (require.main === module) {
  // Grid is 1 mil. panelWidth/Height, edgeMargin and boardMargin are all
  // whole mils; a 100x100mm panel with 20 mil margins looks like this:
  const config: PanelizerConfig = {
    panelWidth: mmToMils(100),
    panelHeight: mmToMils(100),
    edgeMargin: 20,
    boardMargin: 20,
  };

  const boards: BoardSpec[] = [
    { id: 'sensor-a', designId: 'sensor', width: mmToMils(25), height: mmToMils(18), quantity: 4 },
    { id: 'driver', width: mmToMils(40), height: mmToMils(30) },
    { id: 'breakout', width: mmToMils(15), height: mmToMils(60), allowRotation: false },
    { id: 'tiny', designId: 'tiny', width: mmToMils(10), height: mmToMils(10), quantity: 6 },
  ];

  const [panel] = packAll(boards, config);
  const issues = validate(panel);

  console.log(`Placed: ${panel.placed.length}, Unplaced: ${panel.unplaced.length}`);
  console.log(`Cuts: ${panel.cutList.length}`);
  console.log(`Validation issues: ${issues.length}`);
  if (issues.length) console.log(issues);
  console.log(panel);

}
