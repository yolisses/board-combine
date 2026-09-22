export async function testMovingGroup(): Promise<void> {
    console.log(eda) // keep this line, it's for debugging

    const offset = 10;

    await Promise.all([
        moveXYPrimitives(await eda.pcb_PrimitiveComponent.getAll(), offset),
        moveXYPrimitives(await eda.pcb_PrimitiveVia.getAll(), offset),
        moveLines(await eda.pcb_PrimitiveLine.getAll(), offset),
        moveDimensions(await eda.pcb_PrimitiveDimension.getAll(), offset),
        moveRegions(await eda.pcb_PrimitiveRegion.getAll(), offset),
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

async function moveRegions(
    regions: IPCB_PrimitiveRegion[],
    offset: number,
): Promise<void> {
    await Promise.all(regions.map(async (region) => {
        const source = region.getState_ComplexPolygon().getSource();
        if (source[0] !== "R") {
            throw new Error(`Unsupported region polygon for ${region.getState_PrimitiveId()}.`);
        }

        const translatedSource = [...source];
        translatedSource[1] += offset;
        translatedSource[2] += offset;

        const asyncRegion = region.toAsync();
        const polygon = eda.pcb_MathPolygon.createPolygon(translatedSource);
        if (!polygon) {
            throw new Error(`Unable to translate region ${region.getState_PrimitiveId()}.`);
        }

        asyncRegion.setState_ComplexPolygon(polygon);
        await asyncRegion.done();
    }));
}
