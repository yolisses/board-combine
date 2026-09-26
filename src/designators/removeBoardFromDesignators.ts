export async function removeBoardFromDesignators() {
  const all = await eda.pcb_PrimitiveComponent.getAll();

  // Only real parts have a designator — skip sheet symbols, netports, etc.
  const parts = all.filter(
    (c) =>
      c.getState_PrimitiveType() === "Component" && c.getState_Designator(),
  );

  console.log(parts);

  await Promise.all(
    parts.map(async (comp) => {
      const original = comp.getState_Designator();
      if (!original) return;

      const cleaned = original.split("$")[0]; // "C1$CBB?" -> "C1"

      if (cleaned !== original) {
        await eda.pcb_PrimitiveComponent.modify(comp.getState_PrimitiveId(), {
          designator: cleaned,
        });
        console.log(`${original} -> ${cleaned}`);
      }
    }),
  );
}
