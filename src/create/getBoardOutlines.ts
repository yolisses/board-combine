export async function getBoardOutlines(): Promise<IPCB_PrimitivePolyline[]> {
  const polylines = await eda.pcb_PrimitivePolyline.getAll();
  return polylines.filter((polyline) => {
    return polyline.getState_Layer() === EPCB_LayerId.BOARD_OUTLINE;
  });
}
