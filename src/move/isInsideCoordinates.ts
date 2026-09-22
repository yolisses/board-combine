import { Rect } from "../Rect";
import { isInside } from "./isInside";

export function isInsideCoordinates(rect: Rect, coordinates: number[]): boolean {
    return coordinates.length >= 2 && isInside(rect, coordinates[0], coordinates[1]);
}
