export const MILS_PER_MM = 1 / 0.0254; // 39.3700787...
export const MILS_PER_INCH = 1000;

/**
 * Converts millimeters to whole mils, always rounding UP. Rounding up
 * (rather than to nearest) guarantees a board's placed footprint is never
 * smaller than the design actually requires — the 1 mil of slack this can
 * add is negligible and safe to give away.
 */
export function mmToMils(mm: number): number {
  return Math.ceil(mm * MILS_PER_MM);
}

export function inchesToMils(inches: number): number {
  return Math.ceil(inches * MILS_PER_INCH);
}
