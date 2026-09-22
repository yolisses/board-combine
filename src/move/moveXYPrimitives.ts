import { Rect } from "../Rect";
import { XYPrimitiveSnapshot } from "./snapshots";

export async function moveXYPrimitives(
    primitives: XYPrimitiveSnapshot[],
    source: Rect,
    targetX: number,
    targetY: number,
    rotated: boolean): Promise<void> {
    await Promise.all(primitives.map(async ({ primitive, x, y, rotation }) => {
        const asyncPrimitive = primitive.toAsync();
        const relativeX = x - source.position.x;
        const relativeY = y - source.position.y;
        if (rotated) {
            asyncPrimitive.setState_X(targetX + source.size.y - relativeY);
            asyncPrimitive.setState_Y(targetY + relativeX);
            if ("setState_Rotation" in asyncPrimitive) {
                asyncPrimitive.setState_Rotation(
                    (rotation ?? 0) + 90
                );
            }
        } else {
            asyncPrimitive.setState_X(targetX + relativeX);
            asyncPrimitive.setState_Y(targetY + relativeY);
        }
        await asyncPrimitive.done();
    }));
}
