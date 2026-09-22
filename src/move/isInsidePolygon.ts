import { Rect } from "../Rect";
import { isInside } from "./isInside";

export function isInsidePolygon(rect: Rect, polygon: IPCB_Polygon): boolean {
    const source = polygon.getSource();
    return (
        typeof source[1] === "number" &&
        typeof source[2] === "number" &&
        isInside(rect, source[1], source[2])
    );
}
