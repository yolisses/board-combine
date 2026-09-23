import { Vector2 } from "../geometry/Vector2";
import { Primitive } from "./Primitive";

export class StringPrimitive extends Primitive {
  constructor(public raw: IPCB_PrimitiveString) {
    super();
  }

  async move(offset: Vector2): Promise<void> {
    await eda.pcb_PrimitiveString.modify(this.raw.getState_PrimitiveId(), {
      x: this.raw.getState_X() + offset.x,
      y: this.raw.getState_Y() + offset.y,
    });
  }
}
