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

async function moveXYPrimitives(
    primitives: Array<IPCB_PrimitiveComponent | IPCB_PrimitiveVia>,
    offset: number,
): Promise<void> {
    await Promise.all(primitives.map(async (primitive) => {
        const asyncPrimitive = primitive.toAsync();
        asyncPrimitive.setState_X(primitive.getState_X() + offset);
        asyncPrimitive.setState_Y(primitive.getState_Y() + offset);
        await asyncPrimitive.done();
    }));
}

async function moveLines(
    lines: IPCB_PrimitiveLine[],
    offset: number,
): Promise<void> {
    await Promise.all(lines.map(async (line) => {
        const asyncLine = line.toAsync();
        asyncLine.setState_StartX(line.getState_StartX() + offset);
        asyncLine.setState_StartY(line.getState_StartY() + offset);
        asyncLine.setState_EndX(line.getState_EndX() + offset);
        asyncLine.setState_EndY(line.getState_EndY() + offset);
        await asyncLine.done();
    }));
}

async function moveDimensions(
    dimensions: IPCB_PrimitiveDimension[],
    offset: number,
): Promise<void> {
    await Promise.all(dimensions.map(async (dimension) => {
        const asyncDimension = dimension.toAsync();
        const coordinates = dimension.getState_CoordinateSet().map(
            (coordinate) => coordinate + offset,
        );
        asyncDimension.setState_CoordinateSet(coordinates);
        await asyncDimension.done();
    }));
}

async function movePolylines(
    polylines: IPCB_PrimitivePolyline[],
    offset: number,
): Promise<void> {
    await Promise.all(polylines.map(async (polyline) => {
        const asyncPolyline = polyline.toAsync();
        asyncPolyline.setState_Polygon(
            translatePolygon(polyline.getState_Polygon(), offset),
        );
        await asyncPolyline.done();
    }));
}

async function moveStrings(
    strings: IPCB_PrimitiveString[],
    offset: number,
): Promise<void> {
    await Promise.all(strings.map(async (stringPrimitive) => {
        const asyncString = stringPrimitive.toAsync();
        asyncString.setState_X(stringPrimitive.getState_X() + offset);
        asyncString.setState_Y(stringPrimitive.getState_Y() + offset);
        await asyncString.done();
    }));
}

async function moveRegions(
    regions: IPCB_PrimitiveRegion[],
    offset: number,
): Promise<void> {
    await Promise.all(regions.map(async (region) => {
        const asyncRegion = region.toAsync();
        asyncRegion.setState_ComplexPolygon(
            translatePolygon(region.getState_ComplexPolygon(), offset),
        );
        await asyncRegion.done();
    }));
}

async function movePolygonPrimitives(
    primitives: Array<IPCB_PrimitivePour | IPCB_PrimitiveFill>,
    offset: number,
): Promise<void> {
    await Promise.all(primitives.map(async (primitive) => {
        const asyncPrimitive = primitive.toAsync();
        asyncPrimitive.setState_ComplexPolygon(
            translatePolygon(primitive.getState_ComplexPolygon(), offset),
        );
        await asyncPrimitive.done();
    }));
}

function translatePolygon(polygon: IPCB_Polygon, offset: number): IPCB_Polygon {
    const source = polygon.getSource();
    const translatedSource = [...source];

    if (source[0] === "R" || source[0] === "CIRCLE") {
        translatedSource[1] += offset;
        translatedSource[2] += offset;
    } else {
        for (let index = 0; index < translatedSource.length; index++) {
            if (typeof translatedSource[index] !== "number") {
                continue;
            }
            translatedSource[index] += offset;
        }
    }

    const translatedPolygon = eda.pcb_MathPolygon.createPolygon(translatedSource);
    if (!translatedPolygon) {
        throw new Error("Unable to translate polygon primitive.");
    }
    return translatedPolygon;
}
