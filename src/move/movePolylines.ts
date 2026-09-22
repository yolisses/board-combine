import { PolygonSnapshot } from "./snapshots";
import { translatePolygon } from "./translatePolygon";

export async function movePolylines(
    polylines: PolygonSnapshot<IPCB_PrimitivePolyline>[],
    offsetX: number,
    offsetY: number): Promise<void> {
    await Promise.all(polylines.map(async ({ primitive, source }) => {
        const asyncPolyline = primitive.toAsync();
        asyncPolyline.setState_Polygon(
            translatePolygon(source, offsetX, offsetY)
        );
        await asyncPolyline.done();
    }));
}
