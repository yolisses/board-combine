import { Rect } from "./Rect";

export interface BoardPrimitives {
    components: IPCB_PrimitiveComponent[];
    vias: IPCB_PrimitiveVia[];
    lines: IPCB_PrimitiveLine[];
    polylines: IPCB_PrimitivePolyline[];
    strings: IPCB_PrimitiveString[];
    dimensions: IPCB_PrimitiveDimension[];
    regions: IPCB_PrimitiveRegion[];
    pours: IPCB_PrimitivePour[];
    fills: IPCB_PrimitiveFill[];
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

async function moveXYPrimitives(
    primitives: Array<IPCB_PrimitiveComponent | IPCB_PrimitiveVia>,
    source: Rect,
    targetX: number,
    targetY: number,
    rotated: boolean,
): Promise<void> {
    await Promise.all(primitives.map(async (primitive) => {
        const asyncPrimitive = primitive.toAsync();
        const relativeX = primitive.getState_X() - source.position.x;
        const relativeY = primitive.getState_Y() - source.position.y;
        if (rotated) {
            asyncPrimitive.setState_X(targetX + source.size.y - relativeY);
            asyncPrimitive.setState_Y(targetY + relativeX);
            if ("setState_Rotation" in asyncPrimitive) {
                asyncPrimitive.setState_Rotation(
                    primitive.getState_Rotation() + 90,
                );
            }
        } else {
            asyncPrimitive.setState_X(targetX + relativeX);
            asyncPrimitive.setState_Y(targetY + relativeY);
        }
        await asyncPrimitive.done();
    }));
}

async function moveLines(
    lines: IPCB_PrimitiveLine[],
    offsetX: number,
    offsetY: number,
): Promise<void> {
    await Promise.all(lines.map(async (line) => {
        const asyncLine = line.toAsync();
        asyncLine.setState_StartX(line.getState_StartX() + offsetX);
        asyncLine.setState_StartY(line.getState_StartY() + offsetY);
        asyncLine.setState_EndX(line.getState_EndX() + offsetX);
        asyncLine.setState_EndY(line.getState_EndY() + offsetY);
        await asyncLine.done();
    }));
}

async function moveDimensions(
    dimensions: IPCB_PrimitiveDimension[],
    offsetX: number,
    offsetY: number,
): Promise<void> {
    await Promise.all(dimensions.map(async (dimension) => {
        const asyncDimension = dimension.toAsync();
        const coordinates = dimension.getState_CoordinateSet().map(
            (coordinate, index) => coordinate + (index % 2 === 0 ? offsetX : offsetY),
        );
        asyncDimension.setState_CoordinateSet(coordinates);
        await asyncDimension.done();
    }));
}

async function movePolylines(
    polylines: IPCB_PrimitivePolyline[],
    offsetX: number,
    offsetY: number,
): Promise<void> {
    await Promise.all(polylines.map(async (polyline) => {
        const asyncPolyline = polyline.toAsync();
        asyncPolyline.setState_Polygon(
            translatePolygon(polyline.getState_Polygon(), offsetX, offsetY),
        );
        await asyncPolyline.done();
    }));
}

async function moveStrings(
    strings: IPCB_PrimitiveString[],
    offsetX: number,
    offsetY: number,
): Promise<void> {
    await Promise.all(strings.map(async (stringPrimitive) => {
        const asyncString = stringPrimitive.toAsync();
        asyncString.setState_X(stringPrimitive.getState_X() + offsetX);
        asyncString.setState_Y(stringPrimitive.getState_Y() + offsetY);
        await asyncString.done();
    }));
}

async function moveRegions(
    regions: IPCB_PrimitiveRegion[],
    offsetX: number,
    offsetY: number,
): Promise<void> {
    await Promise.all(regions.map(async (region) => {
        const asyncRegion = region.toAsync();
        asyncRegion.setState_ComplexPolygon(
            translatePolygon(region.getState_ComplexPolygon(), offsetX, offsetY),
        );
        await asyncRegion.done();
    }));
}

async function movePolygonPrimitives(
    primitives: Array<IPCB_PrimitivePour | IPCB_PrimitiveFill>,
    offsetX: number,
    offsetY: number,
): Promise<void> {
    await Promise.all(primitives.map(async (primitive) => {
        const asyncPrimitive = primitive.toAsync();
        asyncPrimitive.setState_ComplexPolygon(
            translatePolygon(primitive.getState_ComplexPolygon(), offsetX, offsetY),
        );
        await asyncPrimitive.done();
    }));
}

function isInside(rect: Rect, x: number, y: number): boolean {
    return (
        x >= rect.position.x &&
        x <= rect.position.x + rect.size.x &&
        y >= rect.position.y &&
        y <= rect.position.y + rect.size.y
    );
}

function isInsideCoordinates(rect: Rect, coordinates: number[]): boolean {
    return coordinates.length >= 2 && isInside(rect, coordinates[0], coordinates[1]);
}

function isInsidePolygon(rect: Rect, polygon: IPCB_Polygon): boolean {
    const source = polygon.getSource();
    return (
        typeof source[1] === "number" &&
        typeof source[2] === "number" &&
        isInside(rect, source[1], source[2])
    );
}

function translatePolygon(
    polygon: IPCB_Polygon,
    offsetX: number,
    offsetY: number,
): IPCB_Polygon {
    const source = polygon.getSource();
    const translatedSource = [...source];
    if (source[0] === "R" || source[0] === "CIRCLE") {
        translatedSource[1] += offsetX;
        translatedSource[2] += offsetY;
    } else {
        for (let index = 0; index < translatedSource.length; index++) {
            if (typeof translatedSource[index] !== "number") {
                continue;
            }
            translatedSource[index] += index % 2 === 1 ? offsetX : offsetY;
        }
    }

    const translatedPolygon = eda.pcb_MathPolygon.createPolygon(translatedSource);
    if (!translatedPolygon) {
        throw new Error("Unable to translate polygon primitive.");
    }
    return translatedPolygon;
}