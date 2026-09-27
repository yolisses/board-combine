export async function rebuildAllPours() {
  const pours = await eda.pcb_PrimitivePour.getAll();
  await Promise.all(
    pours.map((pour) => {
      pour.rebuildCopperRegion();
    }),
  );
}
