import { Rect } from "../geometry/Rect";
import { Primitive } from "../primitives/Primitive";
import { createPrimitive } from "./createPrimitive";

type Region = [number, number, number, number];

export async function createBoardPrimitives(rect: Rect): Promise<Primitive[]> {
  const { position, size } = rect;

  // This is a weird way of declaring the rectangle.
  // It works nevertheless.
  const region: Region = [
    position.x,
    position.x + size.x,
    position.y - size.y,
    position.y,
  ];
  console.log(region);

  const rawPrimitives = await eda.pcb_Document.getPrimitivesInRegion(...region);
  console.log(rawPrimitives);

  return rawPrimitives.map((rawPrimitive) => {
    const primitive = createPrimitive(rawPrimitive);
    return primitive;
  });
}
