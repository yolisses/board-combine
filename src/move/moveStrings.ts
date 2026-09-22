import { StringSnapshot } from "./snapshots";

export async function moveStrings(
    strings: StringSnapshot[],
    offsetX: number,
    offsetY: number): Promise<void> {
    await Promise.all(strings.map(async ({ primitive, x, y }) => {
        const asyncString = primitive.toAsync();
        asyncString.setState_X(x + offsetX);
        asyncString.setState_Y(y + offsetY);
        await asyncString.done();
    }));
}
