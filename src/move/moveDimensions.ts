export async function moveDimensions(
    dimensions: IPCB_PrimitiveDimension[],
    offsetX: number,
    offsetY: number): Promise<void> {
    await Promise.all(dimensions.map(async (dimension) => {
        const asyncDimension = dimension.toAsync();
        const coordinates = dimension.getState_CoordinateSet().map(
            (coordinate, index) => coordinate + (index % 2 === 0 ? offsetX : offsetY)
        );
        asyncDimension.setState_CoordinateSet(coordinates);
        await asyncDimension.done();
    }));
}
