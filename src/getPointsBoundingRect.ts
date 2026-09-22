import { Rect } from "./Rect";
import { Vector2 } from "./Vector2";

export function getPointsBoundingRect(points: Vector2[]): Rect {
  if (points.length < 1) {
    throw new Error("Outline with no points", { cause: points });
  }

  const min = points[0];
  const max = points[0];

  points.forEach((point) => {
    if (point.x < min.x) {
      min.x = point.x;
    }
    if (point.y < min.y) {
      min.y = point.y;
    }
    if (point.x > max.x) {
      max.x = point.x;
    }
    if (point.y > max.y) {
      max.y = point.y;
    }
  });

  return { min, max };
}
