import { Primitive } from "./Primitive";
import type { Vector2 } from "./Vector2";

export class Via extends Primitive {
  constructor(public raw: IPCB_PrimitiveVia) {
    super();
  }

  async move(offset: Vector2): Promise<void> {
    const x = this.raw.getState_X();
    const y = this.raw.getState_X();
    const raw = this.raw.toAsync();
    raw.setState_X(x + offset.x);
    raw.setState_Y(y + offset.y);
    await raw.done();
  }
}
