import { Rect } from "../Rect";
import { isInside } from "./isInside";

export function isInsidePolygon(rect: Rect, source: TPCB_PolygonSourceArray): boolean {
    return (
        typeof source[1] === "number" &&
        typeof source[2] === "number" &&
        isInside(rect, source[1], source[2])
    );
}
