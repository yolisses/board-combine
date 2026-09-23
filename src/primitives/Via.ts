import { Vector2 } from "../geometry/Vector2";
import { Primitive } from "./Primitive";

export class Via extends Primitive {
  constructor(public raw: IPCB_PrimitiveVia) {
    super();
  }

  async move(offset: Vector2): Promise<void> {
    const x = this.raw.getState_X();
    const y = this.raw.getState_Y();
    await eda.pcb_PrimitiveVia.modify(this.raw.getState_PrimitiveId(), {
      x: x + offset.x,
      y: y + offset.y,
    });
  }
}
