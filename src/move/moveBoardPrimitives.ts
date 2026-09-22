import { Rect } from "../Rect";
import { isInside } from "./isInside";
import { isInsideCoordinates } from "./isInsideCoordinates";
import { isInsidePolygon } from "./isInsidePolygon";
import { moveDimensions } from "./moveDimensions";
import { moveLines } from "./moveLines";
import { movePolygonPrimitives } from "./movePolygonPrimitives";
import { movePolylines } from "./movePolylines";
import { moveRegions } from "./moveRegions";
import { moveStrings } from "./moveStrings";
import { moveXYPrimitives } from "./moveXYPrimitives";

export interface BoardPrimitives {
    components: IPCB_PrimitiveComponent[];
    dimensions: IPCB_PrimitiveDimension[];
    fills: IPCB_PrimitiveFill[];
    lines: IPCB_PrimitiveLine[];
    polylines: IPCB_PrimitivePolyline[];
    pours: IPCB_PrimitivePour[];
    regions: IPCB_PrimitiveRegion[];
    strings: IPCB_PrimitiveString[];
    vias: IPCB_PrimitiveVia[];
}

export async function moveBoardPrimitives(
    source: Rect,
    targetX: number,
    targetY: number,
    rotated: boolean,
    primitives: BoardPrimitives,
): Promise<void> {
    const offsetX = targetX - source.position.x;
    const offsetY = targetY - source.position.y;

    await Promise.all([
        moveXYPrimitives(
            primitives.components.filter((primitive) => isInside(
                source,
                primitive.getState_X(),
                primitive.getState_Y(),
            )),
            source,
            targetX,
            targetY,
            rotated,
        ),
        moveXYPrimitives(
            primitives.vias.filter((primitive) => isInside(
                source,
                primitive.getState_X(),
                primitive.getState_Y(),
            )),
            source,
            targetX,
            targetY,
            false,
        ),
        moveLines(
            primitives.lines.filter((line) => isInside(
                source,
                line.getState_StartX(),
                line.getState_StartY(),
            )),
            offsetX,
            offsetY,
        ),
        movePolylines(
            primitives.polylines.filter((polyline) => isInsidePolygon(source, polyline.getState_Polygon())),
            offsetX,
            offsetY,
        ),
        moveStrings(
            primitives.strings.filter((primitive) => isInside(
                source,
                primitive.getState_X(),
                primitive.getState_Y(),
            )),
            offsetX,
            offsetY,
        ),
        moveDimensions(
            primitives.dimensions.filter((dimension) => isInsideCoordinates(source, dimension.getState_CoordinateSet())),
            offsetX,
            offsetY,
        ),
        moveRegions(
            primitives.regions.filter((region) => isInsidePolygon(source, region.getState_ComplexPolygon())),
            offsetX,
            offsetY,
        ),
        movePolygonPrimitives(
            primitives.pours.filter((primitive) => isInsidePolygon(source, primitive.getState_ComplexPolygon())),
            offsetX,
            offsetY,
        ),
        movePolygonPrimitives(
            primitives.fills.filter((primitive) => isInsidePolygon(source, primitive.getState_ComplexPolygon())),
            offsetX,
            offsetY,
        ),
    ]);
}


