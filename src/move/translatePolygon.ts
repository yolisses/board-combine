export function translatePolygon(
    polygon: IPCB_Polygon,
    offsetX: number,
    offsetY: number): IPCB_Polygon {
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
