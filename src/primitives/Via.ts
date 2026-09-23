import { Vector2 } from "../geometry/Vector2";
import { Trace } from "./Trace";

export class Via extends Trace {
  constructor(public raw: IPCB_PrimitiveVia) {
    super();
  }

  protected async moveDirect(offset: Vector2): Promise<void> {
    const x = this.raw.getState_X();
    const y = this.raw.getState_Y();
    await eda.pcb_PrimitiveVia.modify(this.raw.getState_PrimitiveId(), {
      x: x + offset.x,
      y: y + offset.y,
    });
  }
}
