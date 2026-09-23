import { Vector2 } from "../geometry/Vector2";
import { Primitive } from "./Primitive";

export class Component extends Primitive {
  constructor(public raw: IPCB_PrimitiveComponent) {
    super();
  }

  async move(offset: Vector2): Promise<void> {
    await eda.pcb_PrimitiveComponent.modify(this.raw.getState_PrimitiveId(), {
      x: this.raw.getState_X() + offset.x,
      y: this.raw.getState_Y() + offset.y,
    });
  }
}
