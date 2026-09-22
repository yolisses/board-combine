import { Rect } from "../Rect";


export function isInside(rect: Rect, x: number, y: number): boolean {
    return (
        x >= rect.position.x &&
        x <= rect.position.x + rect.size.x &&
        y >= rect.position.y &&
        y <= rect.position.y + rect.size.y
    );
}
