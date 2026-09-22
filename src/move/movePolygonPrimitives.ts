import { PolygonSnapshot } from "./snapshots";
import { translatePolygon } from "./translatePolygon";

export async function movePolygonPrimitives(
    primitives: PolygonSnapshot<IPCB_PrimitivePour | IPCB_PrimitiveFill>[],
    offsetX: number,
    offsetY: number): Promise<void> {
    await Promise.all(primitives.map(async ({ primitive, source }) => {
        const asyncPrimitive = primitive.toAsync();
        asyncPrimitive.setState_ComplexPolygon(
            translatePolygon(source, offsetX, offsetY)
        );
        await asyncPrimitive.done();
    }));
}
