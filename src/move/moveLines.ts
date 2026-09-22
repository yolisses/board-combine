export async function moveLines(
    lines: IPCB_PrimitiveLine[],
    offsetX: number,
    offsetY: number): Promise<void> {
    await Promise.all(lines.map(async (line) => {
        const asyncLine = line.toAsync();
        asyncLine.setState_StartX(line.getState_StartX() + offsetX);
        asyncLine.setState_StartY(line.getState_StartY() + offsetY);
        asyncLine.setState_EndX(line.getState_EndX() + offsetX);
        asyncLine.setState_EndY(line.getState_EndY() + offsetY);
        await asyncLine.done();
    }));
}
