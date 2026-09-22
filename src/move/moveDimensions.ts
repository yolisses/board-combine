import { DimensionSnapshot } from "./snapshots";

export async function moveDimensions(
    dimensions: DimensionSnapshot[],
    offsetX: number,
    offsetY: number): Promise<void> {
    await Promise.all(dimensions.map(async ({ primitive, coordinates: sourceCoordinates }) => {
        const asyncDimension = primitive.toAsync();
        const coordinates = sourceCoordinates.map(
            (coordinate, index) => coordinate + (index % 2 === 0 ? offsetX : offsetY)
        );
        asyncDimension.setState_CoordinateSet(coordinates);
        await asyncDimension.done();
    }));
}
