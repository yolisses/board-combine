import { Rect } from "../geometry/Rect";
import { Primitive } from "../primitives/Primitive";
import { createPrimitive } from "./createPrimitive";

type Region = [number, number, number, number];

export async function createBoardPrimitives(rect: Rect): Promise<Primitive[]> {
  const { position, size } = rect;

  const rawPrimitives = (
    await Promise.all([
      // eda.pcb_PrimitiveArc.getAll(),
      // eda.pcb_PrimitiveAttribute.getAll(),
      eda.pcb_PrimitiveComponent.getAll(),
      // eda.pcb_PrimitiveDimension.getAll(),
      eda.pcb_PrimitiveFill.getAll(),
      // eda.pcb_PrimitiveImage.getAll(),
      eda.pcb_PrimitiveLine.getAll(),
      eda.pcb_PrimitiveObject.getAll(),
      // eda.pcb_PrimitivePad.getAll(),
      eda.pcb_PrimitivePolyline.getAll(),
      eda.pcb_PrimitivePour.getAll(),
      eda.pcb_PrimitiveRegion.getAll(),
      // eda.pcb_PrimitiveString.getAll(),
      eda.pcb_PrimitiveVia.getAll(),
    ])
  ).flat();

  const region: Region = [
    Math.min(position.x, position.x + size.x),
    Math.max(position.x, position.x + size.x),
    Math.max(position.y, position.y - size.y),
    Math.min(position.y, position.y - size.y),
  ];
  console.log(region);

  const primitivesInRegion = await Promise.all(
    rawPrimitives.map(async (rawPrimitive) => {
      const bounds = await eda.pcb_Primitive.getPrimitivesBBox([rawPrimitive]);
      if (!bounds) {
        return undefined;
      }

      const intersects =
        bounds.maxX >= region[0] &&
        bounds.minX <= region[1] &&
        bounds.maxY >= region[3] &&
        bounds.minY <= region[2];
      return intersects ? rawPrimitive : undefined;
    }),
  );

  return primitivesInRegion
    .filter((rawPrimitive) => rawPrimitive !== undefined)
    .map((rawPrimitive) => {
      const primitive = createPrimitive(rawPrimitive);
      return primitive;
    });
}
