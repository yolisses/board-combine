import { Vector2 } from "../geometry/Vector2";

type PolygonCommand = Exclude<TPCB_PolygonSourceArray[number], number>;

function moveCoordinatePair(
  source: TPCB_PolygonSourceArray,
  index: number,
  offset: Vector2,
  transformPoint?: (point: Vector2) => Vector2,
): void {
  const x = source[index];
  const y = source[index + 1];
  if (typeof x === "number" && typeof y === "number") {
    const point = transformPoint
      ? transformPoint({ x, y })
      : { x: x + offset.x, y: y + offset.y };
    source[index] = point.x;
    source[index + 1] = point.y;
  }
}

function moveLine(
  source: TPCB_PolygonSourceArray,
  index: number,
  offset: Vector2,
  transformPoint?: (point: Vector2) => Vector2,
): number {
  while (typeof source[index] === "number") {
    moveCoordinatePair(source, index, offset, transformPoint);
    index += 2;
  }
  return index;
}

function moveArc(
  source: TPCB_PolygonSourceArray,
  index: number,
  offset: Vector2,
  transformPoint?: (point: Vector2) => Vector2,
): number {
  moveCoordinatePair(source, index + 1, offset, transformPoint);
  return index + 3;
}

function moveBezier(
  source: TPCB_PolygonSourceArray,
  index: number,
  offset: Vector2,
  transformPoint?: (point: Vector2) => Vector2,
): number {
  return moveLine(source, index, offset, transformPoint);
}

function moveRectangle(
  source: TPCB_PolygonSourceArray,
  index: number,
  offset: Vector2,
  transformPoint?: (point: Vector2) => Vector2,
): number {
  if (transformPoint) {
    const x = source[index];
    const y = source[index + 1];
    const width = source[index + 2];
    const height = source[index + 3];
    if (
      typeof x === "number" &&
      typeof y === "number" &&
      typeof width === "number" &&
      typeof height === "number"
    ) {
      const topLeft = transformPoint({ x, y: y - height });
      source[index] = topLeft.x;
      source[index + 1] = topLeft.y;
    }
    [source[index + 2], source[index + 3]] = [
      source[index + 3],
      source[index + 2],
    ];
  } else {
    moveCoordinatePair(source, index, offset);
  }
  return index + 6;
}

function moveCircle(
  source: TPCB_PolygonSourceArray,
  index: number,
  offset: Vector2,
  transformPoint?: (point: Vector2) => Vector2,
): number {
  moveCoordinatePair(source, index, offset, transformPoint);
  return index + 3;
}

export function movePolygon(
  polygon: IPCB_Polygon,
  offset: Vector2,
): IPCB_Polygon {
  return movePolygonSource(polygon.getSource(), offset);
}

export function movePolygonSource(
  initialSource: TPCB_PolygonSourceArray,
  offset: Vector2,
  transformPoint?: (point: Vector2) => Vector2,
): IPCB_Polygon {
  const source = [...initialSource];
  let index = 0;

  if (typeof source[0] === "number") {
    moveCoordinatePair(source, 0, offset, transformPoint);
    index = 2;
  }

  while (index < source.length) {
    const command = source[index];
    if (typeof command !== "string") {
      index += 1;
      continue;
    }

    index = movePolygonCommand(
      command,
      source,
      index + 1,
      offset,
      transformPoint,
    );
  }

  const movedPolygon = eda.pcb_MathPolygon.createPolygon(source);
  if (!movedPolygon) {
    throw new Error("Failed to create moved polygon");
  }
  return movedPolygon;
}

function movePolygonCommand(
  command: PolygonCommand,
  source: TPCB_PolygonSourceArray,
  index: number,
  offset: Vector2,
  transformPoint?: (point: Vector2) => Vector2,
): number {
  switch (command) {
    case "L":
      return moveLine(source, index, offset, transformPoint);
    case "ARC":
    case "CARC":
      return moveArc(source, index, offset, transformPoint);
    case "C":
      return moveBezier(source, index, offset, transformPoint);
    case "R":
      return moveRectangle(source, index, offset, transformPoint);
    case "CIRCLE":
      return moveCircle(source, index, offset, transformPoint);
  }
}
