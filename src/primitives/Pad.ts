import { Vector2 } from "../geometry/Vector2";
import { Primitive } from "./Primitive";

export class Pad extends Primitive {
  constructor(public raw: IPCB_PrimitivePad) {
    super();
  }

  async move(offset: Vector2): Promise<void> {
    await eda.pcb_PrimitivePad.modify(this.raw.getState_PrimitiveId(), {
      x: this.raw.getState_X() + offset.x,
      y: this.raw.getState_Y() + offset.y,
    });
  }
}
