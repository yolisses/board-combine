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
import {
    DimensionSnapshot,
    LineSnapshot,
    PolygonSnapshot,
    StringSnapshot,
    XYPrimitiveSnapshot,
} from "./snapshots";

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
    const components: XYPrimitiveSnapshot[] = primitives.components.map((primitive) => ({
        primitive,
        x: primitive.getState_X(),
        y: primitive.getState_Y(),
        rotation: primitive.getState_Rotation(),
    }));
    const vias: XYPrimitiveSnapshot[] = primitives.vias.map((primitive) => ({
        primitive,
        x: primitive.getState_X(),
        y: primitive.getState_Y(),
    }));
    const lines: LineSnapshot[] = primitives.lines.map((primitive) => ({
        primitive,
        startX: primitive.getState_StartX(),
        startY: primitive.getState_StartY(),
        endX: primitive.getState_EndX(),
        endY: primitive.getState_EndY(),
    }));
    const polylines: PolygonSnapshot<IPCB_PrimitivePolyline>[] = primitives.polylines.map((primitive) => ({
        primitive,
        source: [...primitive.getState_Polygon().getSource()],
    }));
    const strings: StringSnapshot[] = primitives.strings.map((primitive) => ({
        primitive,
        x: primitive.getState_X(),
        y: primitive.getState_Y(),
    }));
    const dimensions: DimensionSnapshot[] = primitives.dimensions.map((primitive) => ({
        primitive,
        coordinates: [...primitive.getState_CoordinateSet()] as TPCB_PrimitiveDimensionCoordinateSet,
    }));
    const regions: PolygonSnapshot<IPCB_PrimitiveRegion>[] = primitives.regions.map((primitive) => ({
        primitive,
        source: [...primitive.getState_ComplexPolygon().getSource()],
    }));
    const pours: PolygonSnapshot<IPCB_PrimitivePour>[] = primitives.pours.map((primitive) => ({
        primitive,
        source: [...primitive.getState_ComplexPolygon().getSource()],
    }));
    const fills: PolygonSnapshot<IPCB_PrimitiveFill>[] = primitives.fills.map((primitive) => ({
        primitive,
        source: [...primitive.getState_ComplexPolygon().getSource()],
    }));

    await Promise.all([
        moveXYPrimitives(
            components.filter(({ x, y }) => isInside(
                source,
                x,
                y,
            )),
            source,
            targetX,
            targetY,
            rotated,
        ),
        moveXYPrimitives(
            vias.filter(({ x, y }) => isInside(
                source,
                x,
                y,
            )),
            source,
            targetX,
            targetY,
            false,
        ),
        moveLines(
            lines.filter(({ startX, startY }) => isInside(
                source,
                startX,
                startY,
            )),
            offsetX,
            offsetY,
        ),
        movePolylines(
            polylines.filter(({ source: polygonSource }) => isInsidePolygon(source, polygonSource)),
            offsetX,
            offsetY,
        ),
        moveStrings(
            strings.filter(({ x, y }) => isInside(
                source,
                x,
                y,
            )),
            offsetX,
            offsetY,
        ),
        moveDimensions(
            dimensions.filter(({ coordinates }) => isInsideCoordinates(source, coordinates)),
            offsetX,
            offsetY,
        ),
        moveRegions(
            regions.filter(({ source: polygonSource }) => isInsidePolygon(source, polygonSource)),
            offsetX,
            offsetY,
        ),
        movePolygonPrimitives(
            pours.filter(({ source: polygonSource }) => isInsidePolygon(source, polygonSource)),
            offsetX,
            offsetY,
        ),
        movePolygonPrimitives(
            fills.filter(({ source: polygonSource }) => isInsidePolygon(source, polygonSource)),
            offsetX,
            offsetY,
        ),
    ]);
}


