import { Rect } from "../geometry/Rect";
import { Vector2 } from "../geometry/Vector2";

function validateNumber(value: unknown, source: any): asserts value is number {
  if (typeof value !== "number") {
    throw new Error("Value is not a number: " + value + ", source: " + source);
  }
}

function getPointsBoundingRect(points: Vector2[]): Rect {
  let minX = points[0].x;
  let minY = points[0].y;
  let maxX = points[0].x;
  let maxY = points[0].y;

  points.forEach((point) => {
    const { x, y } = point;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  });

  const rect = new Rect(
    { x: minX, y: maxY }, // As always, messing with the y axis convention messes things up.
    { x: maxX - minX, y: maxY - minY },
  );
  return rect;
}

function getPolygonPoints(source: TPCB_PolygonSourceArray): Vector2[] {
  const points: Vector2[] = [];

  const initialX = source[0];
  const initialY = source[1];
  validateNumber(initialX, source);
  validateNumber(initialY, source);

  points.push({ x: initialX, y: initialY });

  let index = 2;
  while (index < source.length) {
    const value = source[index];

    if (value === "L") {
      index++;
      continue;
    }

    if (typeof value === "string") {
      throw new Error("Not implemented for operation " + value, {
        cause: source,
      });
    }

    const x = source[index + 0];
    const y = source[index + 1];
    validateNumber(x, source);
    validateNumber(y, source);

    const point: Vector2 = { x, y };
    points.push(point);
    index += 2;
  }
  return points;
}

export function getPolygonBoundingRect(source: TPCB_PolygonSourceArray): Rect {
  if (source[0] === "R") {
    const [_, x, y, width, height] = source;
    validateNumber(x, source);
    validateNumber(y, source);
    validateNumber(width, source);
    validateNumber(height, source);
    return new Rect({ x, y }, { x: width, y: height });
  }

  if (source[0] === "CIRCLE") {
    const [_, cx, cy, radius] = source;
    validateNumber(cx, source);
    validateNumber(cy, source);
    validateNumber(radius, source);
    return new Rect(
      { x: cx - radius, y: cy - radius },
      { x: 2 * radius, y: 2 * radius },
    );
  }

  const points = getPolygonPoints(source);
  return getPointsBoundingRect(points);
}
