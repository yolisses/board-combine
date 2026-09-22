import { BOARD_OUTLINE_LAYER } from ".";


export async function testMovingGroup(): Promise<void> {
    console.log(eda) // for debugging
    const polylines = await eda.pcb_PrimitivePolyline.getAll();
    const outlines = polylines.filter(
        (polyline) => polyline.getState_Layer() === BOARD_OUTLINE_LAYER
    );
}
