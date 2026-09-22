export function translatePolygon(
    source: TPCB_PolygonSourceArray,
    offsetX: number,
    offsetY: number): IPCB_Polygon {
    const translatedSource = [...source];
    if (source[0] === "R" || source[0] === "CIRCLE") {
        translatedSource[1] = (source[1] as number) + offsetX;
        translatedSource[2] = (source[2] as number) + offsetY;
    } else {
        for (let index = 0; index < translatedSource.length; index++) {
            const value = translatedSource[index];
            if (typeof value !== "number") {
                continue;
            }
            translatedSource[index] = value + (
                index % 2 === 1 ? offsetX : offsetY
            );
        }
    }

    const translatedPolygon = eda.pcb_MathPolygon.createPolygon(translatedSource);
    if (!translatedPolygon) {
        throw new Error("Unable to translate polygon primitive.");
    }
    return translatedPolygon;
}
