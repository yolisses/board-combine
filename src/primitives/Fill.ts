import { Vector2 } from "../geometry/Vector2";
import { Primitive } from "./Primitive";
import { movePolygon } from "./movePolygon";

export class Fill extends Primitive {
  constructor(public raw: IPCB_PrimitiveFill) {
    super();
  }

  async move(offset: Vector2): Promise<void> {
    await eda.pcb_PrimitiveFill.modify(this.raw.getState_PrimitiveId(), {
      complexPolygon: movePolygon(this.raw.getState_ComplexPolygon(), offset),
    });
  }
}
