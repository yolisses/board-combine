import { Vector2 } from "../geometry/Vector2";
import { Primitive } from "./Primitive";

export class Dimension extends Primitive {
  constructor(public raw: IPCB_PrimitiveDimension) {
    super();
  }

  async move(offset: Vector2): Promise<void> {
    const coordinates = this.raw.getState_CoordinateSet().map((coordinate, index) =>
      coordinate + (index % 2 === 0 ? offset.x : offset.y),
    ) as TPCB_PrimitiveDimensionCoordinateSet;
    await eda.pcb_PrimitiveDimension.modify(this.raw.getState_PrimitiveId(), {
      coordinateSet: coordinates,
    });
  }
}
