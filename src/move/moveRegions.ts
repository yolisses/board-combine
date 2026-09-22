import { translatePolygon } from "./translatePolygon";

export async function moveRegions(
    regions: IPCB_PrimitiveRegion[],
    offsetX: number,
    offsetY: number): Promise<void> {
    await Promise.all(regions.map(async (region) => {
        const asyncRegion = region.toAsync();
        asyncRegion.setState_ComplexPolygon(
            translatePolygon(region.getState_ComplexPolygon(), offsetX, offsetY)
        );
        await asyncRegion.done();
    }));
}
