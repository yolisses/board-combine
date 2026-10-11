import { getBoardOutlines } from "./create/getBoardOutlines";

export async function removeInnerBoardOutlines() {
  const outlines = await getBoardOutlines();
  return Promise.all(
    outlines.map((outline) => {
      eda.pcb_PrimitivePolyline.delete(outline.getState_PrimitiveId());
    }),
  );
}
