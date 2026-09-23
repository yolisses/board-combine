import { createPrimitive } from "./createPrimitive";
import { Primitive } from "./Primitive";
import { Rect } from "./Rect";

type Region = [number, number, number, number];

export async function createBoardPrimitives(rect: Rect): Promise<Primitive[]> {
  const { position, size } = rect;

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
