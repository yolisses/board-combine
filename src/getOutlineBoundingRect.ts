import type { Outline } from "./Outline";
import { Rect } from "./Rect";

export function getOutlineBoundingRect(outline: Outline): Rect {
  const polygon = outline.getState_Polygon();
  const source = polygon.getSource();

  if (source[0] === "R") {
    const [_, x, y, width, height] = source;
    console.log(source);
    return new Rect({ x, y }, { x: width, y: height });
  }

  throw new Error(
    'getOutlineBoundingRect not implemented to outlines with type different of "R"',
    { cause: outline },
  );
}
