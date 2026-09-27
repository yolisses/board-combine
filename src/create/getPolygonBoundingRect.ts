import { Rect } from "../geometry/Rect";

export function getPolygonBoundingRect(source: TPCB_PolygonSourceArray): Rect {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  let currentX: number | undefined;
  let currentY: number | undefined;

  const includePoint = (x: number, y: number) => {
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  };

  const readNumber = (index: number): number => {
    const value = source[index];

    if (typeof value !== "number" || !Number.isFinite(value)) {
      throw new Error(`Expected number at index ${index}`);
    }

    return value;
  };

  const normalizeAngle = (angle: number): number => {
    const twoPi = Math.PI * 2;
    return ((angle % twoPi) + twoPi) % twoPi;
  };

  const angleOnArc = (
    angle: number,
    startAngle: number,
    sweep: number,
  ): boolean => {
    const epsilon = 1e-10;

    if (Math.abs(sweep) >= Math.PI * 2 - epsilon) {
      return true;
    }

    if (sweep >= 0) {
      const delta = normalizeAngle(angle - startAngle);
      return delta <= sweep + epsilon;
    }

    const delta = normalizeAngle(startAngle - angle);
    return delta <= -sweep + epsilon;
  };

  const includeArc = (
    startX: number,
    startY: number,
    arcAngle: number,
    endX: number,
    endY: number,
  ) => {
    includePoint(startX, startY);
    includePoint(endX, endY);

    const sweep = (arcAngle * Math.PI) / 180;

    if (Math.abs(sweep) < 1e-15) {
      return;
    }

    const dx = endX - startX;
    const dy = endY - startY;
    const chord = Math.hypot(dx, dy);

    if (chord < 1e-15) {
      // Start and end coincide. Without additional information,
      // the center/radius is ambiguous. Treat it as a full circle.
      throw new Error(
        "Cannot determine ARC bounding box when start and end points coincide",
      );
    }

    const halfChord = chord / 2;
    const halfSweep = sweep / 2;

    const sinHalf = Math.sin(Math.abs(halfSweep));

    if (Math.abs(sinHalf) < 1e-15) {
      // Essentially a straight line.
      return;
    }

    const radius = halfChord / sinHalf;

    // Midpoint of the chord.
    const mx = (startX + endX) / 2;
    const my = (startY + endY) / 2;

    // Unit normal to the chord.
    const nx = -dy / chord;
    const ny = dx / chord;

    // Distance from chord midpoint to circle center.
    const centerDistance = Math.sqrt(
      Math.max(0, radius * radius - halfChord * halfChord),
    );

    // The sign determines which side of the chord the center is on.
    // For a positive (counter-clockwise) sweep, the center lies to
    // the right of the chord when looking from start -> end.
    const side = sweep > 0 ? -1 : 1;

    const cx = mx + nx * centerDistance * side;
    const cy = my + ny * centerDistance * side;

    const startAngle = Math.atan2(startY - cy, startX - cx);

    // A circular arc's extrema can only occur at the endpoints or
    // at angles 0, π/2, π, 3π/2.
    const cardinalAngles = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2];

    for (const angle of cardinalAngles) {
      if (angleOnArc(angle, startAngle, sweep)) {
        includePoint(
          cx + radius * Math.cos(angle),
          cy + radius * Math.sin(angle),
        );
      }
    }
  };

  let i = 0;

  while (i < source.length) {
    const command = source[i];

    if (typeof command === "number") {
      throw new Error(`Unexpected number at index ${i}`);
    }

    switch (command) {
      case "L": {
        // x1 y1 L x2 y2 x3 y3 ...
        const x = readNumber(i + 1);
        const y = readNumber(i + 2);

        includePoint(x, y);
        currentX = x;
        currentY = y;

        i += 3;
        break;
      }

      case "ARC":
      case "CARC": {
        const startX = readNumber(i + 1);
        const startY = readNumber(i + 2);
        const arcAngle = readNumber(i + 3);
        const endX = readNumber(i + 4);
        const endY = readNumber(i + 5);

        includeArc(startX, startY, arcAngle, endX, endY);

        currentX = endX;
        currentY = endY;

        i += 6;
        break;
      }

      case "C": {
        throw new Error(
          "Cubic Bézier (C) bounding rectangles are not implemented",
        );
      }

      case "R": {
        const x = readNumber(i + 1);
        const y = readNumber(i + 2);
        const width = readNumber(i + 3);
        const height = readNumber(i + 4);
        const rotation = readNumber(i + 5);
        const round = readNumber(i + 6);

        // The rectangle's four outer corners are sufficient for
        // its bounding box. `round` does not enlarge the bounds.
        const angle = (rotation * Math.PI) / 180;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);

        const corners = [
          [0, 0],
          [width, 0],
          [width, height],
          [0, height],
        ];

        for (const [localX, localY] of corners) {
          const px = x + localX * cos - localY * sin;
          const py = y + localX * sin + localY * cos;

          includePoint(px, py);
        }

        // The rectangle command is self-contained, so its final point
        // is not necessarily meaningful as the polygon's current point.
        i += 7;
        break;
      }

      case "CIRCLE": {
        const cx = readNumber(i + 1);
        const cy = readNumber(i + 2);
        const radius = readNumber(i + 3);

        if (radius < 0) {
          throw new Error("Circle radius cannot be negative");
        }

        includePoint(cx - radius, cy - radius);
        includePoint(cx + radius, cy + radius);

        i += 4;
        break;
      }
    }
  }

  if (
    minX === Infinity ||
    minY === Infinity ||
    maxX === -Infinity ||
    maxY === -Infinity
  ) {
    throw new Error("Empty polygon source array");
  }

  return {
    position: { x: minX, y: minY },
    size: { x: maxX - minX, y: maxY - minY },
    rotated: false,
  };
}
