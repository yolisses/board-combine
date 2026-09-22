import { LineSnapshot } from "./snapshots";

export async function moveLines(
    lines: LineSnapshot[],
    offsetX: number,
    offsetY: number): Promise<void> {
    await Promise.all(lines.map(async ({ primitive, startX, startY, endX, endY }) => {
        const asyncLine = primitive.toAsync();
        asyncLine.setState_StartX(startX + offsetX);
        asyncLine.setState_StartY(startY + offsetY);
        asyncLine.setState_EndX(endX + offsetX);
        asyncLine.setState_EndY(endY + offsetY);
        await asyncLine.done();
    }));
}
