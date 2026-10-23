import { Rect } from "../geometry/Rect";
import { Primitive } from "../primitives/Primitive";
import { createPrimitive } from "./createPrimitive";

type Region = [number, number, number, number];

export async function createBoardPrimitives(
  rect: Rect,
): Promise<{ primitives: Primitive[]; bounds: Rect }> {
  const { position, size } = rect;

  const rawPrimitives = (
    await Promise.all([
      eda.pcb_PrimitiveArc.getAll(),
      // eda.pcb_PrimitiveAttribute.getAll(),
      eda.pcb_PrimitiveComponent.getAll(),
      // eda.pcb_PrimitiveDimension.getAll(),
      eda.pcb_PrimitiveFill.getAll(),
      eda.pcb_PrimitiveImage.getAll(),
      eda.pcb_PrimitiveLine.getAll(),
      eda.pcb_PrimitiveObject.getAll(),
      // eda.pcb_PrimitivePad.getAll(),
      eda.pcb_PrimitivePolyline.getAll(),
      eda.pcb_PrimitivePour.getAll(),
      eda.pcb_PrimitiveRegion.getAll(),
      eda.pcb_PrimitiveString.getAll(),
      eda.pcb_PrimitiveVia.getAll(),
    ])
  ).flat();

  const region: Region = [
    Math.min(position.x, position.x + size.x),
    Math.max(position.x, position.x + size.x),
    Math.max(position.y, position.y - size.y),
    Math.min(position.y, position.y - size.y),
  ];

  const primitivesWithBounds = await Promise.all(
    rawPrimitives.map(async (rawPrimitive) => {
      const bounds = await eda.pcb_Primitive.getPrimitivesBBox([rawPrimitive]);
      return { rawPrimitive, bounds };
    }),
  );

  const primitivesInRegion = primitivesWithBounds.filter(({ bounds }) => {
    if (!bounds) {
      return false;
    }

    return (
      bounds.maxX >= region[0] &&
      bounds.minX <= region[1] &&
      bounds.maxY >= region[3] &&
      bounds.minY <= region[2]
    );
  });

  const allBounds = primitivesWithBounds.flatMap(({ bounds }) =>
    bounds ? [bounds] : [],
  );
  const bounds = allBounds.length
    ? new Rect(
        {
          x: Math.min(...allBounds.map(({ minX }) => minX)),
          y: Math.max(...allBounds.map(({ maxY }) => maxY)),
        },
        {
          x:
            Math.max(...allBounds.map(({ maxX }) => maxX)) -
            Math.min(...allBounds.map(({ minX }) => minX)),
          y:
            Math.max(...allBounds.map(({ maxY }) => maxY)) -
            Math.min(...allBounds.map(({ minY }) => minY)),
        },
      )
    : rect;

  return {
    primitives: primitivesInRegion.map(({ rawPrimitive }) =>
      createPrimitive(rawPrimitive, rect),
    ),
    bounds,
  };
}
