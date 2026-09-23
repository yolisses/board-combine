import { Vector2 } from "../geometry/Vector2";
import { Primitive } from "./Primitive";

export class Attribute extends Primitive {
  constructor(public raw: IPCB_PrimitiveAttribute) {
    super();
  }

  async move(offset: Vector2): Promise<void> {
    const x = this.raw.getState_X();
    const y = this.raw.getState_Y();
    await eda.pcb_PrimitiveAttribute.modify(this.raw.getState_PrimitiveId(), {
      x: x === null ? null : x + offset.x,
      y: y === null ? null : y + offset.y,
    });
  }
}
