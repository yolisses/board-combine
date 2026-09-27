export function assertTraceIdsUnchanged(
  expectedIds: Set<string>,
  actualIds: Set<string>,
  stage: string,
): void {
  const created = [...actualIds].filter((id) => !expectedIds.has(id));
  const deleted = [...expectedIds].filter((id) => !actualIds.has(id));
  if (created.length || deleted.length) {
    throw new Error(
      `PCB traces changed during ${stage}: ${created.length} created, ${deleted.length} deleted`,
    );
  }
}
