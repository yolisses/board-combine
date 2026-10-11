/**
 * For some apparent bug, calling simply
   `eda.pcb_PrimitivePolyline.getAll(undefined, EPCB_LayerId.BOARD_OUTLINE)`
   causes `polyline.getState_Polygon()` to return in the format `[number,
   number, "L", number, number]` instead of the correct `["R", number, number,
   number, number]`. What a bummer.
 */
export async function getBoardOutlines(): Promise<IPCB_PrimitivePolyline[]> {
  const polylines = await eda.pcb_PrimitivePolyline.getAll();
  return polylines.filter((polyline) => {
    return polyline.getState_Layer() === EPCB_LayerId.BOARD_OUTLINE;
  });
}
