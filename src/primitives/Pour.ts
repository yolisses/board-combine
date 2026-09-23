import { Vector2 } from "../geometry/Vector2";
import { Primitive } from "./Primitive";
import { movePolygon } from "./movePolygon";

export class Pour extends Primitive {
  constructor(public raw: IPCB_PrimitivePour) {
    super();
  }

  async move(offset: Vector2): Promise<void> {
    await eda.pcb_PrimitivePour.modify(this.raw.getState_PrimitiveId(), {
      complexPolygon: movePolygon(this.raw.getState_ComplexPolygon(), offset),
    });
  }
}
