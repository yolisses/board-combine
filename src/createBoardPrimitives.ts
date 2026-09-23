import { createPrimitive } from "./createPrimitive";
import { Primitive } from "./Primitive";
import { Rect } from "./Rect";

type Coordinates = [number, number, number, number];

export async function createBoardPrimitives(rect: Rect): Promise<Primitive[]> {
  const { position, size } = rect;

  const coordinates: Coordinates = [
    position.x,
    position.x + size.x,
    position.y + size.y,
    position.y,
  ];
  console.log(coordinates);

  const rawPrimitives = await eda.pcb_Document.getPrimitivesInRegion(
    ...coordinates,
  );
  console.log(rawPrimitives);

  return rawPrimitives.map((rawPrimitive) => {
    const primitive = createPrimitive(rawPrimitive);
    return primitive;
  });
}
