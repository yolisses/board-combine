import { Rect } from "../Rect";

export async function moveXYPrimitives(
    primitives: Array<IPCB_PrimitiveComponent | IPCB_PrimitiveVia>,
    source: Rect,
    targetX: number,
    targetY: number,
    rotated: boolean): Promise<void> {
    await Promise.all(primitives.map(async (primitive) => {
        const asyncPrimitive = primitive.toAsync();
        const relativeX = primitive.getState_X() - source.position.x;
        const relativeY = primitive.getState_Y() - source.position.y;
        if (rotated) {
            asyncPrimitive.setState_X(targetX + source.size.y - relativeY);
            asyncPrimitive.setState_Y(targetY + relativeX);
            if ("setState_Rotation" in asyncPrimitive) {
                asyncPrimitive.setState_Rotation(
                    primitive.getState_Rotation() + 90
                );
            }
        } else {
            asyncPrimitive.setState_X(targetX + relativeX);
            asyncPrimitive.setState_Y(targetY + relativeY);
        }
        await asyncPrimitive.done();
    }));
}
