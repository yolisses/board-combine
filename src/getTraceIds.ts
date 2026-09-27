export async function getTraceIds(): Promise<Set<string>> {
  const [lines, arcs] = await Promise.all([
    eda.pcb_PrimitiveLine.getAll(),
    eda.pcb_PrimitiveArc.getAll(),
  ]);
  return new Set(
    [...lines, ...arcs].map((trace) => trace.getState_PrimitiveId()),
  );
}
