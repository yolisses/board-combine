import { Panel } from "./pack/panelizer";

export async function drawCutLines(panel: Panel) {
  const lineWidth = 6;
  await Promise.all(
    panel.cuts.flatMap((cut) => {
      const { x1, x2, y1, y2 } = cut;
      const layerIds = [
        EPCB_LayerId.TOP_SOLDER_MASK,
        EPCB_LayerId.BOTTOM_SOLDER_MASK,
      ] as const;
      return layerIds.map((layerId) => {
        const source: TPCB_PolygonSourceArray = [x1, -y1, "L", x2, -y2];
        const polygon = eda.pcb_MathPolygon.createPolygon(source);
        if (!polygon) {
          throw new Error("Failed to create cut line polygon");
        }
        return eda.pcb_PrimitivePolyline.create(
          "",
          layerId,
          polygon,
          lineWidth,
        );
      });
    }),
  );
}
