import { Vector2 } from "../geometry/Vector2";
import { Trace } from "./Trace";

export class Arc extends Trace {
  constructor(public raw: IPCB_PrimitiveArc) {
    super();
  }

  protected async moveDirect(offset: Vector2): Promise<void> {
    await eda.pcb_PrimitiveArc.modify(this.raw.getState_PrimitiveId(), {
      startX: this.raw.getState_StartX() + offset.x,
      startY: this.raw.getState_StartY() + offset.y,
      endX: this.raw.getState_EndX() + offset.x,
      endY: this.raw.getState_EndY() + offset.y,
    });
  }
}
