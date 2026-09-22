import { translatePolygon } from "./translatePolygon";

export async function movePolygonPrimitives(
    primitives: Array<IPCB_PrimitivePour | IPCB_PrimitiveFill>,
    offsetX: number,
    offsetY: number): Promise<void> {
    await Promise.all(primitives.map(async (primitive) => {
        const asyncPrimitive = primitive.toAsync();
        asyncPrimitive.setState_ComplexPolygon(
            translatePolygon(primitive.getState_ComplexPolygon(), offsetX, offsetY)
        );
        await asyncPrimitive.done();
    }));
}
