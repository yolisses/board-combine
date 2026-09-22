import { PanelResult, ValidationIssue } from './types';
import { overlaps, inflate, contains } from './geometry';

/**
 * Sanity-checks a PanelResult: every board must be within the panel's edge
 * margin, and every pair of boards must respect the configured board
 * margin (checked via inflating each board by half the margin and testing
 * for overlap). Cheap, deterministic, and meant to run after every pack —
 * catches heuristic edge cases as new placement strategies are added.
 */
export function validate(result: PanelResult): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const { panel, placed } = result;

  const usable = {
    x: panel.edgeMargin,
    y: panel.edgeMargin,
    width: panel.panelWidth - panel.edgeMargin * 2,
    height: panel.panelHeight - panel.edgeMargin * 2,
  };

  for (const b of placed) {
    if (!contains(usable, b)) {
      issues.push({
        type: 'out-of-bounds',
        message: `Board ${b.id} falls outside the usable panel area (edge margin ${panel.edgeMargin}).`,
        boardIds: [b.id],
      });
    }
  }

  const halfMargin = panel.boardMargin / 2;
  for (let i = 0; i < placed.length; i++) {
    for (let j = i + 1; j < placed.length; j++) {
      const a = inflate(placed[i], halfMargin);
      const b = inflate(placed[j], halfMargin);
      if (overlaps(a, b)) {
        issues.push({
          type: 'overlap',
          message: `Boards ${placed[i].id} and ${placed[j].id} are closer than the required board margin (${panel.boardMargin}).`,
          boardIds: [placed[i].id, placed[j].id],
        });
      }
    }
  }

  return issues;
}
