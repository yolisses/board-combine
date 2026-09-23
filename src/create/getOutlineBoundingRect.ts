import { Rect } from "../geometry/Rect";
import { Outline } from "./Outline";

export function getOutlineBoundingRect(outline: Outline): Rect {
  const polygon = outline.getState_Polygon();
  const source = polygon.getSource();

  if (source[0] === "R") {
    const [, rawX, rawY, rawWidth, rawHeight] = source;
    const x = Number(rawX);
    const y = Number(rawY);
    const width = Number(rawWidth);
    const height = Number(rawHeight);

    if (![x, y, width, height].every(Number.isFinite)) {
      throw new Error("Board outline has invalid rectangle coordinates", {
        cause: source,
      });
    }

    console.log(source);
    return new Rect({ x, y }, { x: width, y: height });
  }

  throw new Error(
    'getOutlineBoundingRect not implemented to outlines with type different of "R"',
    { cause: outline },
  );
}
