import { translatePolygon } from "./translatePolygon";

export async function movePolylines(
    polylines: IPCB_PrimitivePolyline[],
    offsetX: number,
    offsetY: number): Promise<void> {
    await Promise.all(polylines.map(async (polyline) => {
        const asyncPolyline = polyline.toAsync();
        asyncPolyline.setState_Polygon(
            translatePolygon(polyline.getState_Polygon(), offsetX, offsetY)
        );
        await asyncPolyline.done();
    }));
}
