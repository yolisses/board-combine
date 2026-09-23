import { Vector2 } from "../geometry/Vector2";

export function movePolygon(
  polygon: IPCB_Polygon,
  offset: Vector2,
): IPCB_Polygon {
  let command: "ARC" | "CARC" | "C" | "R" | "CIRCLE" | "L" | undefined;
  let commandIndex = 0;
  const source = polygon.getSource().map((value) => {
    if (typeof value === "string") {
      command = value;
      commandIndex = 0;
      return value;
    }

    const shouldMove =
      command === undefined ||
      command === "L" ||
      command === "C" ||
      (command === "R" && commandIndex < 2) ||
      (command === "CIRCLE" && commandIndex < 2) ||
      ((command === "ARC" || command === "CARC") &&
        (commandIndex < 2 || commandIndex >= 3));
    const moved = shouldMove
      ? value + (commandIndex % 2 === 0 ? offset.x : offset.y)
      : value;
    commandIndex += 1;
    return moved;
  });
  return new IPCB_Polygon(source);
}
