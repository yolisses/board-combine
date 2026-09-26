import { Rect } from "../geometry/Rect";
import { Primitive } from "./Primitive";

export class Dimension extends Primitive {
  private readonly initialCoordinateSet: TPCB_PrimitiveDimensionCoordinateSet;

  constructor(
    public raw: IPCB_PrimitiveDimension,
    boardRect: Rect,
  ) {
    super(boardRect);
    this.initialCoordinateSet = [
      ...raw.getState_CoordinateSet(),
    ] as TPCB_PrimitiveDimensionCoordinateSet;
  }

  async move(): Promise<void> {
    const offset = this.getBoardOffset();
    const coordinates = this.initialCoordinateSet.map(
      (coordinate, index) =>
        coordinate + (index % 2 === 0 ? offset.x : offset.y),
    ) as TPCB_PrimitiveDimensionCoordinateSet;
    await eda.pcb_PrimitiveDimension.modify(this.raw.getState_PrimitiveId(), {
      coordinateSet: coordinates,
    });
  }
}
