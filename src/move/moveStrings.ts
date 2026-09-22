export async function moveStrings(
    strings: IPCB_PrimitiveString[],
    offsetX: number,
    offsetY: number): Promise<void> {
    await Promise.all(strings.map(async (stringPrimitive) => {
        const asyncString = stringPrimitive.toAsync();
        asyncString.setState_X(stringPrimitive.getState_X() + offsetX);
        asyncString.setState_Y(stringPrimitive.getState_Y() + offsetY);
        await asyncString.done();
    }));
}
