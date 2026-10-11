import { Panel } from "./pack/panelizer";

export async function drawCutLines(panel: Panel) {
  await Promise.all(
    panel.cuts.map((cut) => {
      const { x1, x2, y1, y2 } = cut;
      const layerIds = [
        EPCB_LayerId.TOP_SOLDER_MASK,
        EPCB_LayerId.BOTTOM_SOLDER_MASK,
      ] as const;
      return layerIds.map((layerId) => {
        return eda.pcb_PrimitiveLine.create("", layerId, x1, -y1, x2, -y2);
      });
    }),
  );
}
