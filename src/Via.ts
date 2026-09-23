import { Primitive } from "./Primitive";
import type { Vector2 } from "./Vector2";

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
