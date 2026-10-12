const MM_PER_MIL = 0.0254;

export function mmToMil(mm: number): number {
  return mm / MM_PER_MIL;
}

// Optional inverse
export function milToMm(mil: number): number {
  return mil * MM_PER_MIL;
}
