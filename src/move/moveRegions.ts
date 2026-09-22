import { PolygonSnapshot } from "./snapshots";
import { translatePolygon } from "./translatePolygon";

export async function moveRegions(
    regions: PolygonSnapshot<IPCB_PrimitiveRegion>[],
    offsetX: number,
    offsetY: number): Promise<void> {
    await Promise.all(regions.map(async ({ primitive, source }) => {
        const asyncRegion = primitive.toAsync();
        asyncRegion.setState_ComplexPolygon(
            translatePolygon(source, offsetX, offsetY)
        );
        await asyncRegion.done();
    }));
}
