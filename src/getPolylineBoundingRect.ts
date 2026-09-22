import { Rect } from "./Rect";

type RSource = ["R", number, number, number, number];

export function getPolylineBoundingRect(
  polyline: IPCB_PrimitivePolyline,
): Rect {
  const polygon = polyline.getState_Polygon();
  const source = polygon.getSource();

  if (source[0] === "R") {
    const rSource = source as RSource;
    return new Rect(
      { x: rSource[1], y: rSource[2] },
      { x: rSource[3], y: rSource[4] },
    );
  }

  throw Error(
    "getPolylineBoundingRect not implemented to source of type:" + source[0],
    { cause: source },
  );
}
