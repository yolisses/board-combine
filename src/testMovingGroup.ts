import { moveDimensions } from "./move/moveDimensions";
import { moveLines } from "./move/moveLines";
import { movePolygonPrimitives } from "./move/movePolygonPrimitives";
import { movePolylines } from "./move/movePolylines";
import { moveRegions } from "./move/moveRegions";
import { moveStrings } from "./move/moveStrings";
import { moveXYPrimitives } from "./move/moveXYPrimitives";

export async function testMovingGroup(): Promise<void> {
    console.log(eda) // keep this line, it's for debugging

    const offset = 10;

    await Promise.all([
        moveXYPrimitives(await eda.pcb_PrimitiveComponent.getAll(), offset),
        moveXYPrimitives(await eda.pcb_PrimitiveVia.getAll(), offset),
        moveLines(await eda.pcb_PrimitiveLine.getAll(), offset),
        movePolylines(await eda.pcb_PrimitivePolyline.getAll(), offset),
        moveStrings(await eda.pcb_PrimitiveString.getAll(), offset),
        moveDimensions(await eda.pcb_PrimitiveDimension.getAll(), offset),
        moveRegions(await eda.pcb_PrimitiveRegion.getAll(), offset),
        movePolygonPrimitives(await eda.pcb_PrimitivePour.getAll(), offset),
        movePolygonPrimitives(await eda.pcb_PrimitiveFill.getAll(), offset),
    ]);
}
