import { Panel } from "./pack/panelizer";

export async function createPanelBoardOutline(panel: Panel) {
  console.log("here");
  const lineWidth = 6;
  const padding = 20;

  const source: TPCB_PolygonSourceArray = [
    "R",
    -padding,
    padding,
    panel.width + 2 * padding,
    panel.height + 2 * padding,
    0,
    0,
  ];
  console.log(source);

  const polygon = eda.pcb_MathPolygon.createPolygon(source);
  if (!polygon) {
    throw new Error("Failed to create cut line polygon");
  }
  console.log(polygon);

  return eda.pcb_PrimitivePolyline.create(
    "",
    EPCB_LayerId.BOARD_OUTLINE,
    polygon,
    lineWidth,
  );
}
