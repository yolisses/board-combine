import { deleteAllPcbPrimitives } from "./deleteAllPcbPrimitives";

export async function resetPrimitives() {
  await deleteAllPcbPrimitives();

  await eda.pcb_Document.importChanges();

  let importing = true;
  do {
    const primitives = await eda.pcb_Document.getPrimitivesInRegion(
      -1000000000,
      1000000000,
      1000000000,
      -1000000000,
    );
    importing = primitives.length === 0;
  } while (importing);

  await new Promise((resolve) =>
    setTimeout(() => {
      resolve(undefined);
    }, 2000),
  );
}
